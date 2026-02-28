'use client';

import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface GameOverProps {
  score: number;
  level: number;
  onRestart: () => void;
}

export default function GameOver({ score, level, onRestart }: GameOverProps) {
  const [hover, setHover] = useState(false);

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-red-900/90 to-slate-900/90 rounded">
      <div className="text-center space-y-8">
        <h1 className="text-6xl font-black text-red-400 drop-shadow-lg" style={{ textShadow: '0 0 20px rgba(255, 0, 0, 0.5)' }}>
          GAME OVER
        </h1>

        <div className="space-y-4">
          <div>
            <p className="text-lg text-slate-300 font-mono mb-2">Final Score</p>
            <p className="text-5xl font-black text-cyan-400" style={{ textShadow: '0 0 20px rgba(0, 255, 255, 0.5)' }}>
              {score}
            </p>
          </div>

          <div>
            <p className="text-lg text-slate-300 font-mono mb-2">Level Reached</p>
            <p className="text-4xl font-black text-lime-400" style={{ textShadow: '0 0 20px rgba(0, 255, 0, 0.5)' }}>
              {level}
            </p>
          </div>
        </div>

        <Button
          onClick={onRestart}
          onMouseEnter={() => setHover(true)}
          onMouseLeave={() => setHover(false)}
          className={`px-8 py-3 text-lg font-bold rounded transition-all ${
            hover
              ? 'bg-cyan-500 text-slate-900 shadow-lg shadow-cyan-500/50 scale-105'
              : 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/30'
          }`}
        >
          TRY AGAIN
        </Button>
      </div>
    </div>
  );
}
