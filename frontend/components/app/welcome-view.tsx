import { useState } from 'react';
import { Mic } from 'lucide-react';
import { AmbientBackground } from '@/components/app/ambient-background';
import { Button } from '@/components/livekit/button';

interface WelcomeViewProps {
  startButtonText: string;
  onStartCall: (name: string) => void;
}

export const WelcomeView = ({
  startButtonText,
  onStartCall,
}: React.ComponentProps<'div'> & WelcomeViewProps) => {
  const [name, setName] = useState('');

  return (
    <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden font-sans">
      <AmbientBackground />
      <div className="z-10 flex flex-col items-center gap-8">
        {/* Logo */}
        <div className="group relative">
          <div className="absolute -inset-4 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 opacity-50 blur-xl transition-opacity duration-500 group-hover:opacity-75" />
          <div className="relative rounded-3xl border border-white/10 bg-black/50 p-8 shadow-2xl ring-1 ring-white/20 backdrop-blur-xl">
            <Mic className="h-20 w-20 text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
          </div>
        </div>

        {/* Brand Name */}
        <div className="space-y-4 text-center">
          <h1 className="bg-gradient-to-br from-white via-purple-200 to-indigo-200 bg-clip-text text-6xl font-black tracking-tighter text-transparent drop-shadow-sm md:text-8xl">
            IMPROV BATTLE
          </h1>
          <p className="text-lg font-medium tracking-widest text-indigo-200/80 uppercase md:text-xl">
            Voice-First Game Show
          </p>
        </div>

        {/* Name Input */}
        <div className="group relative w-full max-w-sm">
          <div className="absolute -inset-0.5 rounded-lg bg-gradient-to-r from-purple-500 to-indigo-500 opacity-30 blur transition duration-200 group-hover:opacity-75"></div>
          <input
            type="text"
            placeholder="ENTER YOUR NAME"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="relative w-full rounded-lg border border-white/10 bg-black/60 px-6 py-4 text-center text-xl font-bold tracking-wider text-white uppercase placeholder:text-white/30 focus:outline-none"
          />
        </div>

        {/* Start Button */}
        <Button
          variant="primary"
          size="lg"
          onClick={() => onStartCall(name || 'Contestant')}
          className="h-20 rounded-full border-none bg-white px-16 text-2xl font-bold tracking-widest text-black uppercase shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] transition-all duration-300 hover:scale-105 hover:bg-purple-50"
        >
          {startButtonText}
        </Button>
      </div>

      {/* Footer */}
      <div className="fixed bottom-8 text-[10px] font-light tracking-[0.3em] text-white/20 uppercase">
        Powered by LiveKit Agents
      </div>
    </div>
  );
};
