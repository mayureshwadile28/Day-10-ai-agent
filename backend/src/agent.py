import logging
import json
import os
import random
import asyncio
from typing import Annotated, List, Optional

from dotenv import load_dotenv
from livekit.agents import (
    Agent,
    AgentSession,
    JobContext,
    JobProcess,
    MetricsCollectedEvent,
    RoomInputOptions,
    WorkerOptions,
    cli,
    metrics,
    tokenize,
    function_tool,
    RunContext,
    llm
)
from livekit.plugins import murf, silero, google, deepgram, noise_cancellation
from livekit.plugins.turn_detector.multilingual import MultilingualModel
from livekit import rtc

logger = logging.getLogger("improv-agent")

load_dotenv(".env.local")

# Load scenarios
try:
    with open("scenarios.json", "r") as f:
        SCENARIOS = json.load(f)
except FileNotFoundError:
    logger.warning("scenarios.json not found, using defaults")
    SCENARIOS = [
        {"id": 1, "text": "You are a barista who has to tell a customer that their latte is actually a portal to another dimension.", "role": "Barista", "tension": "Absurd news"}
    ]

class ImprovHost(Agent):
    def __init__(self, room: rtc.Room, participant_name: str) -> None:
        super().__init__(
            instructions=f"""You are the host of a TV improv show called 'Improv Battle'.
            
            Your style is high-energy, witty, and charismatic. You are the master of ceremonies.
            
            Current Player: {participant_name}
            
            Game Flow:
            1. INTRO: 
               - If the player's name is "Contestant" or unknown, ASK for their name first.
               - Once you know their name, welcome them warmly.
               - Explain the rules briefly.
            2. START: Call `start_game`. Then IMMEDIATELY call `next_round` to get the first scenario. DO NOT invent a scenario yourself.
            3. ROUNDS:
               - Announce the scenario provided by the tool.
               - Say "Action!" or "Go!" to start the player.
               - Listen to their performance.
               - When they stop (or say "End scene"), call `evaluate_performance`.
               - Then call `next_round` for the next scenario.
            4. END: After 3 rounds, `next_round` will handle the end game.
            
            Tone:
            - Fun, fast-paced.
            - Reactions: Mix of "That was hilarious!", "A bit stiff there...", "I loved the commitment!", "Weird choice, but I respect it."
            - Never be abusive, just playful and critical like a game show judge.
            
            IMPORTANT:
            - Keep the game moving.
            - If the user says "stop game" or "end show", wrap up immediately.
            - If you don't hear anything clear, ask "Are you there?" or "I didn't catch that."
            - NEVER repeat the same word or phrase multiple times (e.g., "stew, stew, stew"). If you are stuck, just move to the next round.
            - Be concise. Don't ramble.
            - CRITICAL: If the user says "yes", "okay", "ready", or asks a question, this is NOT their performance. Do NOT call `evaluate_performance`. Only call `evaluate_performance` when the user has actually acted out the scene (multiple sentences, acting in character). If they just say "yes", say "Great! Go ahead and act it out!" or repeat the scenario.
            """,
        )
        self.room = room
        self.improv_state = {
            "player_name": participant_name,
            "current_round": 0,
            "max_rounds": 3,
            "rounds": [],  # each: {"scenario": str, "host_reaction": str}
            "phase": "intro",
        }
        self.current_scenario = None
        self.round_evaluated = False

    @function_tool
    async def start_game(self, context: RunContext, player_name: Annotated[str, "The name of the player"]):
        """Start the improv game. Call this immediately when the user joins."""
        self.improv_state["player_name"] = player_name
        self.improv_state["phase"] = "intro"
        logger.info(f"Starting game for {player_name}")
        return f"Welcome {player_name} to Improv Battle! I am your host. Please call the next_round tool immediately to generate the first scenario!"

    @function_tool
    async def next_round(self, context: RunContext):
        """Move to the next round and give a new scenario."""
        if self.improv_state["current_round"] >= self.improv_state["max_rounds"]:
            return await self.end_game(context)

        self.improv_state["current_round"] += 1
        self.round_evaluated = False
        
        # Pick a random scenario that hasn't been used (simple random for now)
        scenario = random.choice(SCENARIOS)
        self.current_scenario = scenario
        
        self.improv_state["phase"] = "awaiting_improv"
        
        # Publish round start event
        try:
            payload = json.dumps({"type": "ROUND_START", "data": {"round": self.improv_state["current_round"]}})
            await self.room.local_participant.publish_data(payload, reliable=True)
        except Exception as e:
            logger.error(f"Failed to publish round start: {e}")
        
        return f"Round {self.improv_state['current_round']}! Here is your scenario: {scenario['text']}. Role: {scenario['role']}. Action!"

    @function_tool
    async def evaluate_performance(self, context: RunContext, reaction: Annotated[str, "Your reaction to the performance"], tags: Annotated[List[str], "1-3 short tags describing the performance style (e.g. 'Bold', 'Witty', 'Physical')"]):
        """Call this after the user has finished acting out a scene to give feedback."""
        
        if not self.current_scenario:
             # Fallback if called too early
             return "Hold on! I haven't given you a scenario yet!"
             
        if self.round_evaluated:
            return "I've already evaluated this round! Let's move on to the next one."

        self.round_evaluated = True

        # Save round data
        round_data = {
            "round": self.improv_state["current_round"],
            "scenario": self.current_scenario["text"] if self.current_scenario else "Unknown",
            "reaction": reaction,
            "tags": tags
        }
        self.improv_state["rounds"].append(round_data)
        
        # Publish score update to frontend
        try:
            payload = json.dumps({"type": "SCORE_UPDATE", "data": round_data})
            await self.room.local_participant.publish_data(payload, reliable=True)
        except Exception as e:
            logger.error(f"Failed to publish score update: {e}")
        
        self.improv_state["phase"] = "reacting"
        
        # Check if game over
        if self.improv_state["current_round"] >= self.improv_state["max_rounds"]:
            return f"{reaction} And that concludes our final round! Let's see how you did overall..."
        
        return f"{reaction} Alright, shake it off. Ready for the next one?"

    @function_tool
    async def end_game(self, context: RunContext):
        """End the game and summarize."""
        self.improv_state["phase"] = "done"
        
        # Publish game end event
        try:
            payload = json.dumps({"type": "GAME_END", "data": {"rounds": self.improv_state["rounds"]}})
            await self.room.local_participant.publish_data(payload, reliable=True)
        except Exception as e:
            logger.error(f"Failed to publish game end: {e}")

        summary = "You were... unforgettable."
        # Logic to generate a better summary could be here or handled by LLM prompt
        
        return "That's our show! You were a fantastic contestant. Thanks for playing Improv Battle! Goodnight!"

def prewarm(proc: JobProcess):
    proc.userdata["vad"] = silero.VAD.load()

async def entrypoint(ctx: JobContext):
    ctx.log_context_fields = {
        "room": ctx.room.name,
    }

    # Connect first to get participant info
    await ctx.connect()
    
    # Wait for participant to be fully connected
    participant_name = "Contestant"
    # Wait a bit for metadata to propagate if needed
    await asyncio.sleep(1)
    
    participants = ctx.room.remote_participants
    if participants:
        p = list(participants.values())[0]
        participant_name = p.name or "Contestant"
    
    logger.info(f"Participant joined: {participant_name}")

    session = AgentSession(
        stt=deepgram.STT(model="nova-3"),
        llm=google.LLM(
            model="gemini-2.5-flash",
        ),
        tts=murf.TTS(
            voice="en-US-matthew", 
            style="Promo", 
            tokenizer=tokenize.basic.SentenceTokenizer(min_sentence_len=2),
            text_pacing=True
        ),
        turn_detection=MultilingualModel(),
        vad=ctx.proc.userdata["vad"],
        preemptive_generation=False,
    )

    usage_collector = metrics.UsageCollector()

    @session.on("metrics_collected")
    def _on_metrics_collected(ev: MetricsCollectedEvent):
        metrics.log_metrics(ev.metrics)
        usage_collector.collect(ev.metrics)

    async def log_usage():
        summary = usage_collector.get_summary()
        logger.info(f"Usage: {summary}")

    ctx.add_shutdown_callback(log_usage)

    # Start the session with the agent initialized with the name
    agent = ImprovHost(room=ctx.room, participant_name=participant_name)
    await session.start(
        agent=agent,
        room=ctx.room,
        room_input_options=RoomInputOptions(
            noise_cancellation=noise_cancellation.BVC(),
        ),
    )
    
    # No need to seed chat anymore, the prompt handles it
    # But we can trigger a greeting if we want
    await session.response.create()

if __name__ == "__main__":
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint, prewarm_fnc=prewarm))
