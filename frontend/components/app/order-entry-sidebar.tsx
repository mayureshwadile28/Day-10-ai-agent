import React from 'react';
import { Coffee, X } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/utils';

interface OrderData {
  drinkType?: string;
  size?: string;
  milk?: string;
  extras?: string[];
  name?: string;
}

interface OrderEntrySidebarProps {
  orderData: OrderData;
  open: boolean;
  onClose: () => void;
}

export function OrderEntrySidebar({ orderData, open, onClose }: OrderEntrySidebarProps) {
  // Size mapping for cup height
  const sizeMap: Record<string, number> = {
    small: 140,
    medium: 180,
    large: 220,
  };

  const cupHeight = orderData.size ? sizeMap[orderData.size.toLowerCase()] || 180 : 180;
  const hasWhippedCream = orderData.extras?.some((e) => e.toLowerCase().includes('whipped cream'));

  return (
    <motion.div
      initial={{ x: '-100%' }}
      animate={{ x: open ? '0%' : '-100%' }}
      transition={{ type: 'tween', duration: 0.3, ease: 'easeOut' }}
      className="fixed top-0 left-0 z-50 h-full w-full max-w-md border-r border-purple-200 bg-gradient-to-br from-purple-50 to-indigo-50 p-6 text-zinc-800 shadow-2xl md:w-[400px]"
    >
      <div className="relative z-10 flex h-full flex-col">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-2xl font-bold text-purple-800">
            <Coffee className="h-6 w-6 text-purple-700" />
            Your Order
          </h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-purple-800 transition-colors hover:bg-purple-100"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Live Beverage Visualizer */}
        <div className="mb-6 flex flex-1 flex-col items-center justify-center">
          <div className="relative flex items-end justify-center">
            {/* Coffee Cup Container with Handle */}
            <div className="relative" style={{ height: cupHeight + 20 }}>
              {/* Main Cup Body */}
              <div
                style={{
                  height: cupHeight,
                  width: '130px',
                  transition: 'height 0.4s ease-out',
                }}
                className="relative overflow-hidden rounded-b-3xl border-4 border-gray-300/80 bg-white shadow-2xl"
              >
                {/* Coffee Liquid - fills based on size */}
                {orderData.drinkType && (
                  <div
                    style={{
                      height: '85%',
                      transition: 'height 0.6s ease-out',
                    }}
                    className="absolute bottom-0 w-full bg-gradient-to-t from-amber-900 to-amber-700"
                  />
                )}

                {/* Carbucks Logo on Cup */}
                <div className="absolute top-1/2 left-1/2 z-10 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-purple-600/20 opacity-40">
                  <div className="h-10 w-10 rounded-full bg-purple-600/10" />
                </div>
              </div>

              {/* Cup Handle - Right Side */}
              <div
                className="absolute top-1/2 right-0 translate-x-3 -translate-y-1/2"
                style={{
                  height: cupHeight * 0.45,
                  transition: 'height 0.4s ease-out',
                }}
              >
                <div
                  className="w-10 rounded-r-full border-4 border-gray-300/80 bg-transparent"
                  style={{
                    height: '100%',
                    borderLeft: 'none',
                  }}
                />
              </div>
            </div>

            {/* Whipped Cream - Simple design */}
            {hasWhippedCream && (
              <div
                style={{
                  bottom: cupHeight - 8,
                  transition: 'bottom 0.4s ease-out',
                }}
                className="absolute left-1/2 h-16 w-36 -translate-x-1/2"
              >
                <div className="absolute bottom-0 left-1/2 h-12 w-24 -translate-x-1/2 rounded-full bg-white shadow-md" />
                <div className="absolute bottom-4 left-1/2 h-12 w-20 -translate-x-1/2 rounded-full bg-white shadow-md" />
                <div className="absolute bottom-8 left-1/2 h-10 w-12 -translate-x-1/2 rounded-full bg-white shadow-md" />
              </div>
            )}
          </div>

          {/* Order Details */}
          <div className="mt-8 text-center">
            {orderData.drinkType ? (
              <p className="text-xl font-bold text-purple-900 capitalize">
                {orderData.size && `${orderData.size} `}
                {orderData.drinkType}
              </p>
            ) : (
              <p className="text-lg text-purple-600 italic">Tell me your order...</p>
            )}
          </div>
        </div>

        {/* Order Details List */}
        <div className="space-y-3 rounded-2xl border border-purple-200/50 bg-white/60 p-4 backdrop-blur-sm">
          <h3 className="mb-3 text-sm font-semibold tracking-wider text-purple-800 uppercase">
            Order Details
          </h3>

          <div className="space-y-2 text-sm">
            <OrderDetailRow label="Drink" value={orderData.drinkType} />
            <OrderDetailRow label="Size" value={orderData.size} />
            <OrderDetailRow label="Milk" value={orderData.milk} />
            {orderData.extras && orderData.extras.length > 0 && (
              <OrderDetailRow label="Extras" value={orderData.extras.join(', ')} />
            )}
            <OrderDetailRow label="Name" value={orderData.name} />
          </div>
        </div>

        {/* Footer */}
        <div className="mt-4 text-center">
          <p className="text-xs text-purple-600 italic">Collecting your order...</p>
        </div>
      </div>
    </motion.div>
  );
}

// Helper component for detail rows
function OrderDetailRow({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="font-medium text-purple-700">{label}:</span>
      {value ? (
        <span className="text-purple-900 capitalize">{value}</span>
      ) : (
        <span className="text-xs text-purple-400 italic">waiting...</span>
      )}
    </div>
  );
}
