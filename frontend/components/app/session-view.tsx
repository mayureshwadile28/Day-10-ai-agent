'use client';

import { useEffect, useState } from 'react';
import { useRoomContext } from '@livekit/components-react';
import { motion } from 'motion/react';
import { AppConfig } from '@/app-config';
import { AgentState } from './agent-state';
import { TranscriptionSidebar } from './transcription-sidebar';
import { AmbientBackground } from './ambient-background';
import { Scoreboard } from './scoreboard';
import { RoundIndicator } from './round-indicator';
import { Participant, ConnectionState } from 'livekit-client';
import { useChat } from '@livekit/components-react';

interface SessionViewProps {
  appConfig: AppConfig;
  onAnimationComplete: () => void;
}

export function SessionView({ appConfig, onAnimationComplete }: SessionViewProps) {
  const room = useRoomContext();
  const [agentParticipant, setAgentParticipant] = useState<Participant>();
  const [userParticipant, setUserParticipant] = useState<Participant>();

  useEffect(() => {
    const findParticipants = () => {
      // Find agent
      const agent = Array.from(room.remoteParticipants.values()).find(
        (p) => p.identity.startsWith('agent') || (p.name && p.name.toLowerCase().includes('agent'))
      );
      setAgentParticipant(agent);

      // Find user (local)
      const local = room.localParticipant;
      setUserParticipant(local);
    };

    findParticipants();
    const interval = setInterval(findParticipants, 1000);
    return () => clearInterval(interval);
  }, [room]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onAnimationComplete={onAnimationComplete}
      className="relative w-full h-full overflow-hidden font-sans"
    >
      <AmbientBackground />
      <Scoreboard />
      <RoundIndicator />

      <div className="relative z-10 w-full h-full flex flex-col md:flex-row">
        {/* End Game Button */}
        <div className="absolute bottom-4 left-4 z-50">
          <button
            onClick={() => room.disconnect()}
            className="px-4 py-2 bg-red-500/20 hover:bg-red-500/40 border border-red-500/50 text-red-200 rounded-full text-sm font-medium transition-colors backdrop-blur-sm"
          >
            End Game
          </button>
        </div>

        {/* Left Panel: Agent Console */}
        <motion.div
          initial={{ width: '100%' }}
          animate={{ width: '50%' }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="h-1/2 md:h-full flex items-center justify-center p-8 border-b md:border-b-0 md:border-r border-white/10"
        >
          <div className="relative w-full max-w-md aspect-square flex items-center justify-center">
            {/* Decorative rings */}
            <div className="absolute inset-0 border border-white/5 rounded-full animate-[spin_10s_linear_infinite]" />
            <div className="absolute inset-8 border border-white/5 rounded-full animate-[spin_15s_linear_infinite_reverse]" />

            <AgentState />
          </div>
        </motion.div>

        {/* Right Panel: Transcription Sidebar */}
        <motion.div
          initial={{ x: '100%', opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.8, ease: "easeOut" }}
          className="h-1/2 md:h-full w-full md:w-1/2"
        >
          <TranscriptionSidebar
            agentParticipant={agentParticipant}
            userParticipant={userParticipant}
          />
        </motion.div>
      </div>
    </motion.div>
  );
}
