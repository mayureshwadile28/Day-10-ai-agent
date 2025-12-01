import { CheckCircle, Coffee, X } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface OrderDetails {
  drinkType: string;
  size: string;
  milk: string | null;
  extras: string[];
  name: string;
}

interface ReceiptProps {
  order: OrderDetails | null;
  open: boolean;
  onClose: () => void;
}

export function Receipt({ order, open, onClose }: ReceiptProps) {
  if (!order) return null;

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: open ? '0%' : '100%' }}
      transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
      className="fixed top-0 right-0 z-50 h-full w-full max-w-md border-l border-green-100 bg-white/95 p-6 text-zinc-800 shadow-2xl backdrop-blur-xl md:w-[400px]"
    >
      <div className="relative z-10 flex h-full flex-col">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-2xl font-bold text-green-800">
            <Coffee className="h-6 w-6 text-green-700" />
            Carbucks
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-green-800 transition-colors hover:bg-green-50"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto">
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="border-b border-green-100 pb-6 text-center"
          >
            <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-10 w-10 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold text-green-900">Order Confirmed!</h3>
            <p className="mt-1 text-sm text-zinc-500">
              Thank you, <span className="font-medium text-green-700">{order.name}</span>
            </p>
          </motion.div>

          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="space-y-4 rounded-xl border border-green-100 bg-green-50/50 p-5"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-lg font-medium text-green-900">
                  {order.size} {order.drinkType}
                </p>
                <p className="text-sm text-zinc-500">
                  {order.milk ? `with ${order.milk} Milk` : 'No Milk'}
                </p>
              </div>
              <span className="font-mono text-lg text-green-700">$4.50</span>
            </div>

            {order.extras && order.extras.length > 0 && (
              <div className="border-t border-green-200/50 pt-3">
                <p className="mb-2 text-xs tracking-wider text-zinc-400 uppercase">Extras</p>
                <ul className="space-y-2">
                  {order.extras.map((extra, i) => (
                    <li key={i} className="flex items-center justify-between text-sm text-zinc-600">
                      <span className="flex items-center gap-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-green-400" />
                        {extra}
                      </span>
                      <span className="font-mono text-green-700">$0.50</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </motion.div>

          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.2 }}
            className="space-y-2 border-t border-green-100 pt-4"
          >
            <div className="flex justify-between text-zinc-500">
              <span>Subtotal</span>
              <span className="font-mono">$5.00</span>
            </div>
            <div className="flex justify-between text-zinc-500">
              <span>Tax</span>
              <span className="font-mono">$0.40</span>
            </div>
            <div className="mt-2 flex justify-between border-t border-green-100 pt-4 text-xl font-bold text-green-900">
              <span>Total</span>
              <span className="font-mono text-green-700">$5.40</span>
            </div>
          </motion.div>
        </div>

        <div className="mt-auto pt-6 text-center">
          <div className="mb-4 h-1 w-full bg-gradient-to-r from-transparent via-green-200 to-transparent" />
          <p className="font-mono text-xs text-zinc-400">
            Order # {Math.floor(Math.random() * 10000)}
          </p>
          <p className="mt-1 text-xs text-zinc-400">Powered by LiveKit Agent</p>
        </div>
      </div>
    </motion.div>
  );
}
