'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface GameMenuProps {
  onStart: () => void;
}

export default function GameMenu({ onStart }: GameMenuProps) {
  const [hover, setHover] = useState(false);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-slate-900/90 to-slate-800/90 rounded">
      <div className="text-center space-y-8">
        <div>
          <h1 className="text-6xl font-black mb-2 text-cyan-400 drop-shadow-lg" style={{ textShadow: '0 0 20px rgba(0, 255, 255, 0.5)' }}>
            SPACE
          </h1>
          <h1 className="text-6xl font-black text-lime-400 drop-shadow-lg" style={{ textShadow: '0 0 20px rgba(0, 255, 0, 0.5)' }}>
            SHOOTER
          </h1>
        </div>

        <p className="text-lg text-cyan-300 font-mono">Destroy enemies • Survive the waves • Reach the highest level</p>

        <div className="space-y-4">
          <Button
            onClick={onStart}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            className={`px-8 py-3 text-lg font-bold rounded transition-all ${
              hover
                ? 'bg-cyan-500 text-slate-900 shadow-lg shadow-cyan-500/50 scale-105'
                : 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/30'
            }`}
          >
            START GAME
          </Button>
        </div>

        <div className="mt-12 text-sm text-cyan-300 font-mono space-y-2">
          <p>⬆️ ⬇️ ⬅️ ➡️ - Move</p>
          <p>SPACE - Shoot</p>
          <p>P / ESC - Pause</p>
        </div>
      </div>
    </div>
  );
}
