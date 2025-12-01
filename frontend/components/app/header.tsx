import { Coffee } from 'lucide-react';

export function Header() {
  return (
    <div className="pointer-events-none absolute top-0 left-0 z-40 flex w-full items-center justify-center p-6">
      <div className="flex items-center gap-3 rounded-full border border-green-100 bg-white/80 px-6 py-3 shadow-sm backdrop-blur-md">
        <div className="rounded-full bg-green-700 p-2 text-white">
          <Coffee className="h-5 w-5" />
        </div>
        <h1 className="text-xl font-bold tracking-tight text-green-900">Carbucks</h1>
      </div>
    </div>
  );
}
