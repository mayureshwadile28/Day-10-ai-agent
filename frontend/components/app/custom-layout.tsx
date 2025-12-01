import React, { useMemo } from 'react';
import { Track } from 'livekit-client';
import { Coffee } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarVisualizer,
  type TrackReference,
  VideoTrack,
  useLocalParticipant,
  useTracks,
  useVoiceAssistant,
} from '@livekit/components-react';
import { cn } from '@/lib/utils';

const MotionContainer = motion.create('div');

export function useLocalTrackRef(source: Track.Source) {
  const { localParticipant } = useLocalParticipant();
  const publication = localParticipant.getTrackPublication(source);
  const trackRef = useMemo<TrackReference | undefined>(
    () => (publication ? { source, participant: localParticipant, publication } : undefined),
    [source, publication, localParticipant]
  );
  return trackRef;
}

interface CustomLayoutProps {
  chatOpen: boolean;
}

export function CustomLayout({ chatOpen }: CustomLayoutProps) {
  const {
    state: agentState,
    audioTrack: agentAudioTrack,
    videoTrack: agentVideoTrack,
  } = useVoiceAssistant();
  const [screenShareTrack] = useTracks([Track.Source.ScreenShare]);
  const cameraTrack: TrackReference | undefined = useLocalTrackRef(Track.Source.Camera);

  const isCameraEnabled = cameraTrack && !cameraTrack.publication.isMuted;
  const isScreenShareEnabled = screenShareTrack && !screenShareTrack.publication.isMuted;

  const isAvatar = agentVideoTrack !== undefined;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center">
      {/* Main Agent Container */}
      <motion.div
        layout
        className="relative flex flex-col items-center gap-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Brand Header */}
        <div className="mb-2 flex items-center gap-3">
          <Coffee className="h-8 w-8 text-purple-500" />
          <span className="bg-gradient-to-r from-purple-400 to-indigo-600 bg-clip-text text-3xl font-bold tracking-tight text-transparent">
            Carbucks
          </span>
        </div>
        {/* Agent Visualizer Card */}
        <div className="group relative">
          {/* Glow Effect */}
          <div className="absolute -inset-1 rounded-full bg-gradient-to-r from-purple-400 to-indigo-600 opacity-15 blur transition-opacity duration-500 group-hover:opacity-30" />

          <div className="relative flex h-64 w-64 items-center justify-center overflow-hidden rounded-full border border-purple-500/20 bg-gradient-to-b from-purple-500/10 to-purple-500/5 shadow-[0_0_50px_-10px_rgba(147,51,234,0.3)] backdrop-blur-2xl">
            {!isAvatar && (
              <BarVisualizer
                barCount={7}
                state={agentState}
                options={{ minHeight: 20, maxHeight: 60 }}
                trackRef={agentAudioTrack}
                className="flex h-full w-full items-center justify-center gap-2"
              >
                <span className="w-3 rounded-full bg-purple-500 transition-all duration-200 ease-in-out data-[lk-highlighted=true]:h-32 data-[lk-highlighted=true]:bg-indigo-600 data-[lk-muted=true]:h-4 data-[lk-muted=true]:bg-purple-200/50" />
              </BarVisualizer>
            )}

            {isAvatar && (
              <VideoTrack trackRef={agentVideoTrack} className="h-full w-full object-cover" />
            )}
          </div>

          {/* Status Badge */}
          <div className="absolute -bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-purple-100 bg-white/90 px-4 py-1.5 shadow-lg backdrop-blur">
            <div
              className={cn(
                'h-2 w-2 animate-pulse rounded-full',
                agentState === 'speaking' ? 'bg-purple-500' : 'bg-violet-400'
              )}
            />
            <span className="text-xs font-medium tracking-wider text-purple-800 uppercase">
              {agentState === 'speaking' ? 'Speaking' : 'Listening'}
            </span>
          </div>
        </div>

        {/* User Camera (Floating) */}
        <AnimatePresence>
          {(isCameraEnabled || isScreenShareEnabled) && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="absolute top-0 -right-32 h-32 w-32 rotate-6 overflow-hidden rounded-2xl border-4 border-white shadow-xl"
            >
              <VideoTrack
                trackRef={cameraTrack || screenShareTrack}
                className="h-full w-full bg-zinc-100 object-cover"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
