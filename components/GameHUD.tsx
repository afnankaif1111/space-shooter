'use client';

interface GameHUDProps {
  score: number;
  combo: number;
  level: number;
  health: number;
}

export default function GameHUD({ score, combo, level, health }: GameHUDProps) {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {/* Top HUD */}
      <div className="absolute top-0 left-0 right-0 p-4 flex justify-between items-center font-mono text-sm">
        <div className="text-cyan-400">
          <p className="font-bold">LEVEL {level}</p>
        </div>
        <div className="text-right text-cyan-400">
          <p className="text-2xl font-bold">{score}</p>
          <p className="text-xs">SCORE</p>
        </div>
      </div>

      {/* Health indicator */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2">
        <div className="flex gap-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className={`w-6 h-6 border-2 ${
                i < health
                  ? 'bg-lime-400 border-lime-400 shadow-lg shadow-lime-400/50'
                  : 'border-slate-600 bg-slate-800/50'
              }`}
              style={{
                clipPath: 'polygon(50% 0%, 100% 38%, 82% 100%, 18% 100%, 0% 38%)',
              }}
            />
          ))}
        </div>
      </div>

      {/* Combo indicator */}
      {combo > 1 && (
        <div
          className="absolute bottom-4 right-4 text-right animate-pulse"
          style={{
            animation: 'pulse 1s cubic-bezier(0.4, 0, 0.6, 1) infinite',
          }}
        >
          <p className="text-3xl font-black text-orange-400" style={{ textShadow: '0 0 10px rgba(255, 165, 0, 0.5)' }}>
            {combo}x
          </p>
          <p className="text-xs text-orange-300">COMBO</p>
        </div>
      )}
    </div>
  );
}
