import GameContainer from '@/components/GameContainer';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Space Shooter | Retro Arcade Game',
  description: 'A high-performance retro arcade space shooter built with Canvas and TypeScript. Destroy enemies, survive waves, and reach the highest level.',
  keywords: ['game', 'space shooter', 'arcade', 'canvas', 'typescript'],
};

export default function GamePage() {
  return (
    <main className="w-full h-screen overflow-hidden bg-slate-900">
      <GameContainer />
    </main>
  );
}
