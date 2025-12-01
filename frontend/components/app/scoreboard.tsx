'use client';

import { useEffect, useState } from 'react';
import { useRoomContext } from '@livekit/components-react';
import { RoomEvent } from 'livekit-client';
import { motion, AnimatePresence } from 'motion/react';

interface RoundData {
    round: number;
    scenario: string;
    reaction: string;
    tags: string[];
}

export function Scoreboard() {
    const room = useRoomContext();
    const [rounds, setRounds] = useState<RoundData[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isGameEnded, setIsGameEnded] = useState(false);

    useEffect(() => {
        if (!room) return;

        const handleData = (payload: Uint8Array, participant: any) => {
            try {
                const str = new TextDecoder().decode(payload);
                const data = JSON.parse(str);
                if (data.type === 'SCORE_UPDATE') {
                    setRounds((prev) => [...prev, data.data]);
                    setIsOpen(true);
                    // Auto-hide after 5 seconds if game hasn't ended
                    setTimeout(() => {
                        if (!isGameEnded) setIsOpen(false);
                    }, 5000);
                } else if (data.type === 'GAME_END') {
                    setIsGameEnded(true);
                    setIsOpen(true);
                }
            } catch (e) {
                console.error('Failed to parse score data', e);
            }
        };

        room.on(RoomEvent.DataReceived, handleData);
        return () => {
            room.off(RoomEvent.DataReceived, handleData);
        };
    }, [room, isGameEnded]);

    if (rounds.length === 0) return null;

    return (
        <div className="absolute bottom-20 left-4 z-40 max-w-sm">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden shadow-2xl"
            >
                <div
                    className="p-4 border-b border-white/10 flex items-center justify-between cursor-pointer"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">Performance Stats</h3>
                    <span className="text-xs text-white/50">{rounds.length} Rounds</span>
                </div>

                <AnimatePresence>
                    {isOpen && (
                        <motion.div
                            initial={{ height: 0 }}
                            animate={{ height: 'auto' }}
                            exit={{ height: 0 }}
                            className="overflow-hidden"
                        >
                            <div className="p-4 space-y-4 max-h-64 overflow-y-auto">
                                {rounds.map((round, i) => (
                                    <div key={i} className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-purple-400">ROUND {round.round}</span>
                                        </div>
                                        <p className="text-xs text-white/70 italic line-clamp-2">"{round.scenario}"</p>
                                        <div className="flex flex-wrap gap-2 pt-1">
                                            {round.tags.map((tag, j) => (
                                                <span
                                                    key={j}
                                                    className="px-2 py-1 bg-white/10 border border-white/20 rounded-md text-[10px] text-white font-medium uppercase tracking-wide"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}
