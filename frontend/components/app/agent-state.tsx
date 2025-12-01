'use client';

import { useRoomContext } from '@livekit/components-react';
import { Track, RemoteParticipant } from 'livekit-client';
import { useEffect, useState, useRef } from 'react';

export function AgentState() {
    const room = useRoomContext();
    const [agentParticipant, setAgentParticipant] = useState<RemoteParticipant>();
    const [volume, setVolume] = useState(0);
    const [isMuted, setIsMuted] = useState(true);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);
    const rafRef = useRef<number | null>(null);

    useEffect(() => {
        const findAgent = () => {
            const agent = Array.from(room.remoteParticipants.values()).find(
                (p) => p.identity.startsWith('agent') || (p.name && p.name.toLowerCase().includes('agent'))
            );
            setAgentParticipant(agent);
        };

        findAgent();
        const interval = setInterval(findAgent, 1000);
        return () => clearInterval(interval);
    }, [room]);

    useEffect(() => {
        if (!agentParticipant) return;

        const handleAudio = () => {
            const pub = agentParticipant.getTrackPublication(Track.Source.Microphone);
            const track = pub?.track;

            setIsMuted(pub?.isMuted ?? true);

            if (track?.mediaStreamTrack && !pub?.isMuted) {
                if (!audioContextRef.current) {
                    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
                }

                const ctx = audioContextRef.current;
                if (ctx.state === 'suspended') {
                    ctx.resume();
                }

                if (!analyserRef.current) {
                    analyserRef.current = ctx.createAnalyser();
                    analyserRef.current.fftSize = 32;
                    analyserRef.current.smoothingTimeConstant = 0.5;
                }

                if (sourceRef.current) {
                    sourceRef.current.disconnect();
                }

                const stream = new MediaStream([track.mediaStreamTrack]);
                sourceRef.current = ctx.createMediaStreamSource(stream);
                sourceRef.current.connect(analyserRef.current);
                // Do NOT connect to destination, otherwise we hear it twice (LiveKit already plays it)

                const updateVolume = () => {
                    if (!analyserRef.current) return;
                    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
                    analyserRef.current.getByteFrequencyData(dataArray);

                    // Calculate average volume
                    let sum = 0;
                    for (let i = 0; i < dataArray.length; i++) {
                        sum += dataArray[i];
                    }
                    const avg = sum / dataArray.length;
                    // Normalize to 0-100 range, boosting lower volumes
                    setVolume(Math.min(100, (avg / 128) * 100 * 1.5));

                    rafRef.current = requestAnimationFrame(updateVolume);
                };

                updateVolume();
            } else {
                setVolume(0);
                if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
            }
        };

        handleAudio();
        // Re-check periodically or listen to events (LiveKit events would be better but polling is robust for now)
        const interval = setInterval(handleAudio, 1000);

        return () => {
            clearInterval(interval);
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
            if (sourceRef.current) sourceRef.current.disconnect();
            // Don't close context as it might be shared or expensive to recreate
        };
    }, [agentParticipant]);

    if (!agentParticipant) {
        return (
            <div className="flex flex-col items-center justify-center gap-4 animate-pulse">
                <div className="w-32 h-32 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                    <div className="w-24 h-24 rounded-full bg-white/10" />
                </div>
                <p className="text-white/40 text-sm tracking-widest uppercase">Connecting to Host...</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center justify-center gap-8">
            <div className="relative w-64 h-64 flex items-center justify-center">
                {/* Glow effect based on volume */}
                <div
                    className="absolute inset-0 bg-purple-500/20 rounded-full transition-all duration-75"
                    style={{
                        filter: `blur(${20 + volume}px)`,
                        opacity: 0.2 + (volume / 200)
                    }}
                />

                {/* Custom Visualizer */}
                <div className="relative z-10 flex items-end justify-center gap-2 h-32">
                    {[...Array(7)].map((_, i) => {
                        // Create a wave effect
                        const height = Math.max(15, Math.min(100, volume * (0.8 + Math.random() * 0.4)));
                        return (
                            <div
                                key={i}
                                className="w-4 bg-purple-500 rounded-full transition-all duration-75 ease-out"
                                style={{
                                    height: `${isMuted ? 15 : height}%`,
                                    opacity: isMuted ? 0.3 : 0.8 + (volume / 500)
                                }}
                            />
                        );
                    })}
                </div>
            </div>

            <div className="flex flex-col items-center gap-2">
                <h3 className="text-2xl font-bold text-white tracking-tight">AI HOST</h3>
                <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isMuted ? 'bg-gray-500' : 'bg-green-500 animate-pulse'}`} />
                    <span className="text-white/60 text-xs uppercase tracking-widest">
                        {isMuted ? 'Silent' : 'Live'}
                    </span>
                </div>
            </div>
        </div>
    );
}
