'use client';

import { useEffect, useState } from 'react';
import { Game } from '@/src/game/core/Game';

interface DebugOverlayProps {
  game: Game | null;
}

export default function DebugOverlay({ game }: DebugOverlayProps) {
  const [fps, setFps] = useState(0);
  const [entityCount, setEntityCount] = useState(0);
  const [bulletCount, setBulletCount] = useState(0);
  const [particleCount, setParticleCount] = useState(0);
  const [poolUsage, setPoolUsage] = useState({ bullets: 0, explosions: 0 });

  useEffect(() => {
    let frameCount = 0;
    let lastTime = performance.now();

    const updateMetrics = () => {
      const now = performance.now();
      const deltaTime = (now - lastTime) / 1000;

      frameCount++;

      if (deltaTime >= 1) {
        setFps(Math.round(frameCount / deltaTime));
        frameCount = 0;
        lastTime = now;

        // Update entity counts
        if (game?.stateMachine.currentState?.name === 'playing') {
          const playingState = game.stateMachine.currentState as any;
          if (playingState) {
            setEntityCount(
              (playingState.enemies?.length || 0) +
              (playingState.bullets?.length || 0) +
              (playingState.powerUps?.length || 0) +
              (playingState.explosions?.length || 0)
            );
            setBulletCount(playingState.bullets?.length || 0);
            setParticleCount(playingState.explosions?.reduce((sum: number, exp: any) => sum + exp.particles.length, 0) || 0);

            if (playingState.bulletPool) {
              setPoolUsage({
                bullets: playingState.bulletPool.active.length,
                explosions: playingState.explosionPool?.active.length || 0,
              });
            }
          }
        }
      }

      requestAnimationFrame(updateMetrics);
    };

    const animId = requestAnimationFrame(updateMetrics);

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [game]);

  return (
    <div className="absolute bottom-4 left-4 bg-slate-900/90 border-2 border-lime-400 p-3 rounded font-mono text-xs text-lime-400 space-y-1">
      <p>FPS: {fps}</p>
      <p>Entities: {entityCount}</p>
      <p>Bullets: {bulletCount}</p>
      <p>Particles: {particleCount}</p>
      <p>Pool: B{poolUsage.bullets}/E{poolUsage.explosions}</p>
    </div>
  );
}
