'use client';

import { useEffect, useState } from 'react';
import { useRoomContext } from '@livekit/components-react';
import { RoomEvent } from 'livekit-client';
import { motion, AnimatePresence } from 'motion/react';

export function RoundIndicator() {
    const room = useRoomContext();
    const [round, setRound] = useState<number>(0);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        if (!room) return;

        const handleData = (payload: Uint8Array, participant: any) => {
            try {
                const str = new TextDecoder().decode(payload);
                const data = JSON.parse(str);
                if (data.type === 'ROUND_START') {
                    setRound(data.data.round);
                    setIsVisible(true);
                } else if (data.type === 'GAME_END') {
                    setIsVisible(false);
                }
            } catch (e) {
                console.error('Failed to parse round data', e);
            }
        };

        room.on(RoomEvent.DataReceived, handleData);
        return () => {
            room.off(RoomEvent.DataReceived, handleData);
        };
    }, [room]);

    if (!isVisible) return null;

    return (
        <div className="absolute top-4 right-[52%] z-40 pointer-events-none">
            <motion.div
                initial={{ opacity: 0, y: -20, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                key={round}
                className="flex items-center gap-3 px-6 py-3 bg-white/10 backdrop-blur-xl border border-white/20 rounded-full shadow-[0_0_30px_rgba(168,85,247,0.4)]"
            >
                <span className="text-xs font-bold text-purple-300 uppercase tracking-widest">Current Round</span>
                <div className="w-px h-4 bg-white/20" />
                <span className="text-2xl font-black text-white leading-none font-mono">{round}</span>
            </motion.div>
        </div>
    );
}
