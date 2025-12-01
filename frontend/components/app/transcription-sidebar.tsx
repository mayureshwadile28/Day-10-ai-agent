'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Participant, Track, TrackPublication } from 'livekit-client';
import { AnimatePresence, motion } from 'motion/react';
import { useTrackTranscription } from '@livekit/components-react';

interface TranscriptionSidebarProps {
  agentParticipant?: Participant;
  userParticipant?: Participant;
}

export function TranscriptionSidebar({
  agentParticipant,
  userParticipant,
}: TranscriptionSidebarProps) {
  const [messages, setMessages] = useState<
    { id: string; role: 'agent' | 'user'; text: string; isQuestion?: boolean }[]
  >([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  const addMessage = useCallback((text: string, id: string, role: 'agent' | 'user', isFinal: boolean) => {
    setMessages((prev) => {
      const existingIndex = prev.findIndex((msg) => msg.id === id);
      const isQuestion =
        role === 'agent' &&
        (text.includes('?') || text.toLowerCase().includes('scenario'));

      if (existingIndex !== -1) {
        // Update existing message
        const newMessages = [...prev];
        newMessages[existingIndex] = { ...newMessages[existingIndex], text, isQuestion };
        return newMessages;
      }

      // Add new message
      return [
        ...prev,
        { id, role, text, isQuestion },
      ];
    });
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="flex h-full w-full flex-col border-l border-white/10 bg-black/40 backdrop-blur-md md:rounded-l-3xl overflow-hidden shadow-2xl">
      <div className="border-b border-white/10 bg-white/5 p-4">
        <h2 className="text-lg font-semibold tracking-wide text-white">Live Transcript</h2>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4" ref={scrollRef}>
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-3 text-sm leading-relaxed ${msg.role === 'user'
                  ? 'rounded-br-none bg-purple-600/80 text-white'
                  : msg.isQuestion
                    ? 'rounded-bl-none border border-amber-500/50 bg-amber-500/20 text-amber-100 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                    : 'rounded-bl-none bg-white/10 text-gray-200'
                  }`}
              >
                {msg.text}
              </div>
              <span className="mt-1 px-1 text-[10px] text-white/30">
                {msg.role === 'agent' ? 'Host' : 'You'}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Hidden components to track transcription */}
      {agentParticipant && (
        <TrackTranscript
          participant={agentParticipant}
          role="agent"
          onSegment={addMessage}
        />
      )}
      {userParticipant && (
        <TrackTranscript
          participant={userParticipant}
          role="user"
          onSegment={addMessage}
        />
      )}
    </div>
  );
}

function TrackTranscript({
  participant,
  role,
  onSegment,
}: {
  participant: Participant;
  role: 'agent' | 'user';
  onSegment: (text: string, id: string, role: 'agent' | 'user', isFinal: boolean) => void;
}) {
  const pub = participant.getTrackPublication(Track.Source.Microphone);

  // Only use hook if publication exists
  if (!pub) return null;

  return <TranscriptionListener publication={pub} participant={participant} role={role} onSegment={onSegment} />;
}

function TranscriptionListener({
  publication,
  participant,
  role,
  onSegment,
}: {
  publication: TrackPublication;
  participant: Participant;
  role: 'agent' | 'user';
  onSegment: (text: string, id: string, role: 'agent' | 'user', isFinal: boolean) => void;
}) {
  const transcription = useTrackTranscription({
    publication,
    participant,
    source: Track.Source.Microphone,
  });

  useEffect(() => {
    const lastSegment = transcription.segments[transcription.segments.length - 1];
    if (lastSegment) {
      onSegment(lastSegment.text, lastSegment.id, role, lastSegment.final);
    }
  }, [transcription.segments, role, onSegment]);

  return null;
}
