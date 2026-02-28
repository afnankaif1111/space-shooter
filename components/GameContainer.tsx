'use client';

import { useEffect, useRef, useState } from 'react';
import { Game } from '@/src/game/core/Game';
import GameMenu from './GameMenu';
import GameHUD from './GameHUD';
import GameOver from './GameOver';
import DebugOverlay from './DebugOverlay';

export default function GameContainer() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<Game | null>(null);
  const [gameState, setGameState] = useState<string>('menu');
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [level, setLevel] = useState(1);
  const [health, setHealth] = useState(3);
  const [debugMode, setDebugMode] = useState(false);

  useEffect(() => {
    // Check for debug mode
    const params = new URLSearchParams(window.location.search);
    setDebugMode(params.get('debug') === 'true');
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const game = new Game(canvas);
    gameRef.current = game;

    // Subscribe to game events
    const unsubscribers = [
      game.eventBus.on('state:changed', (event: any) => {
        setGameState(event.data?.newState ?? 'menu');
      }),
      game.eventBus.on('score:updated', (event: any) => {
        setScore(event.data?.score ?? 0);
        setCombo(event.data?.combo ?? 0);
      }),
      game.eventBus.on('level:changed', (event: any) => {
        setLevel(event.data?.level ?? 1);
      }),
      game.eventBus.on('player:health:changed', (event: any) => {
        setHealth(event.data?.health ?? 3);
      }),
      game.eventBus.on('gameplay:started', (event: any) => {
        setLevel(event.data?.level ?? 1);
        setScore(0);
        setCombo(0);
        setHealth(3);
      }),
    ];

    // Start the game
    game.start();

    // Handle window resize
    const handleResize = () => {
      game.handleResize();
    };

    window.addEventListener('resize', handleResize);

    // Handle pause key
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'KeyP' || e.code === 'Escape') {
        const currentState = (game.stateMachine.getCurrentState() as any)?.name;
        if (currentState === 'playing') {
          const currentScale = game.getLoop().getTimeScale();
          if (currentScale > 0) {
            game.pause();
          } else {
            game.resume();
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
      unsubscribers.forEach((unsubscribe) => unsubscribe());
      game.stop();
    };
  }, []);

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 p-4">
      <div className="relative w-full max-w-4xl">
        {/* Canvas */}
        <canvas
          ref={canvasRef}
          className="w-full border-4 border-cyan-500 shadow-2xl shadow-cyan-500/50 rounded"
          style={{ aspectRatio: '16/9', display: 'block', margin: '0 auto' }}
        />

        {/* HUD Overlay */}
        {gameState === 'playing' && (
          <GameHUD score={score} combo={combo} level={level} health={health} />
        )}

        {/* Menu */}
        {gameState === 'menu' && (
          <GameMenu onStart={() => gameRef.current?.stateMachine.setState('playing')} />
        )}

        {/* Game Over */}
        {gameState === 'gameOver' && (
          <GameOver score={score} level={level} onRestart={() => gameRef.current?.stateMachine.setState('menu')} />
        )}

        {/* Debug Overlay */}
        {debugMode && <DebugOverlay game={gameRef.current} />}
      </div>

      {/* Footer */}
      <p className="mt-8 text-center text-cyan-400 font-mono text-sm">
        Press P or ESC to pause • Arrow keys to move • Space to shoot
      </p>
    </div>
  );
}
