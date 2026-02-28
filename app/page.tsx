import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-white">
      {/* Hero Section */}
      <div className="flex flex-col items-center justify-center min-h-screen px-4 text-center space-y-8">
        <div>
          <h1 className="text-7xl font-black mb-2 drop-shadow-lg" style={{ color: '#00ffff', textShadow: '0 0 30px rgba(0, 255, 255, 0.5)' }}>
            SPACE
          </h1>
          <h1 className="text-7xl font-black drop-shadow-lg" style={{ color: '#00ff00', textShadow: '0 0 30px rgba(0, 255, 0, 0.5)' }}>
            SHOOTER
          </h1>
        </div>

        <p className="text-2xl text-slate-300 font-mono max-w-2xl">
          A production-grade retro arcade game built with Canvas, TypeScript, and Next.js
        </p>

        <div className="flex gap-4 flex-wrap justify-center">
          <Link
            href="/game"
            className="px-8 py-4 text-lg font-bold rounded bg-cyan-600 hover:bg-cyan-500 text-white shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50 transition-all transform hover:scale-105"
          >
            Play Game
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mt-16 text-left">
          <div className="bg-slate-800/50 border border-cyan-500/30 p-6 rounded">
            <h3 className="text-xl font-bold text-cyan-400 mb-3">High Performance</h3>
            <p className="text-slate-300 text-sm">
              60 FPS stable with object pooling, spatial hashing, and optimized rendering pipeline. Handles 100+ entities with zero GC pauses.
            </p>
          </div>

          <div className="bg-slate-800/50 border border-lime-500/30 p-6 rounded">
            <h3 className="text-xl font-bold text-lime-400 mb-3">Senior Architecture</h3>
            <p className="text-slate-300 text-sm">
              Finite State Machine, event-driven systems, and AAA engine patterns. Production-ready code with TypeScript strict mode.
            </p>
          </div>

          <div className="bg-slate-800/50 border border-orange-500/30 p-6 rounded">
            <h3 className="text-xl font-bold text-orange-400 mb-3">Rich Gameplay</h3>
            <p className="text-slate-300 text-sm">
              Multiple enemy types, boss waves, power-ups, difficulty scaling, and combo system. Progressive challenges across 10+ levels.
            </p>
          </div>
        </div>

        {/* Tech Stack */}
        <div className="mt-16 bg-slate-800/50 border border-slate-700 p-8 rounded max-w-2xl">
          <h2 className="text-2xl font-bold text-cyan-400 mb-6">Tech Stack</h2>
          <div className="grid md:grid-cols-2 gap-4 text-left">
            <div>
              <h3 className="font-mono text-lime-400 mb-2">Frontend</h3>
              <ul className="text-sm text-slate-300 space-y-1 font-mono">
                <li>Next.js 16 (App Router)</li>
                <li>React 19.2</li>
                <li>TypeScript (strict mode)</li>
                <li>Tailwind CSS v4</li>
              </ul>
            </div>
            <div>
              <h3 className="font-mono text-cyan-400 mb-2">Game Engine</h3>
              <ul className="text-sm text-slate-300 space-y-1 font-mono">
                <li>Canvas 2D API</li>
                <li>Web Audio API</li>
                <li>RequestAnimationFrame</li>
                <li>Custom Game Loop</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Key Features */}
        <div className="mt-16 max-w-3xl">
          <h2 className="text-3xl font-bold text-cyan-400 mb-8">Key Features</h2>
          <div className="grid md:grid-cols-2 gap-4 text-left">
            {[
              { title: '4 Enemy Types', desc: 'Basic, Zigzag, Tank, Shooter variants' },
              { title: 'Boss Waves', desc: 'Epic encounters every 5 levels' },
              { title: '3 Power-Ups', desc: 'Rapid Fire, Shield, Double Laser' },
              { title: 'Camera System', desc: 'Shake, zoom, viewport management' },
              { title: 'Particle Effects', desc: 'Explosions, trails, pooled for performance' },
              { title: 'Post-Processing', desc: 'Bloom, scanlines, CRT aesthetic' },
              { title: 'Combo System', desc: 'Score multiplier with visual feedback' },
              { title: 'Debug Mode', desc: 'Real-time FPS, entity, and pool metrics' },
            ].map((feature, i) => (
              <div key={i} className="border-l-2 border-cyan-500 pl-4">
                <h3 className="font-bold text-cyan-300">{feature.title}</h3>
                <p className="text-sm text-slate-400">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Architecture Highlights */}
        <div className="mt-16 max-w-3xl bg-slate-900 border border-slate-700 p-8 rounded">
          <h2 className="text-2xl font-bold text-lime-400 mb-6">Architecture Highlights</h2>
          <div className="space-y-4 text-left text-sm">
            <div>
              <h3 className="font-mono text-cyan-400 mb-2">Finite State Machine (FSM)</h3>
              <p className="text-slate-300">AAA game engine pattern with lifecycle methods: onEnter, update, render, onExit. States: Menu → Playing → Paused → GameOver</p>
            </div>
            <div>
              <h3 className="font-mono text-lime-400 mb-2">Object Pooling</h3>
              <p className="text-slate-300">Pre-allocated bullets, explosions, and particles. Eliminates garbage collection pauses during gameplay.</p>
            </div>
            <div>
              <h3 className="font-mono text-orange-400 mb-2">Spatial Partitioning</h3>
              <p className="text-slate-300">Grid-based collision detection reduces complexity from O(n²) to O(n). Handles 100+ enemies efficiently.</p>
            </div>
            <div>
              <h3 className="font-mono text-cyan-400 mb-2">Event-Driven Architecture</h3>
              <p className="text-slate-300">Pub/Sub system decouples game systems. Events: player damage, enemy killed, powerup collected, etc.</p>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="mt-16 max-w-2xl bg-slate-800/50 border border-slate-700 p-6 rounded">
          <h2 className="text-2xl font-bold text-cyan-400 mb-4">Controls</h2>
          <div className="grid grid-cols-2 gap-4 text-left text-sm font-mono">
            <div>
              <span className="text-lime-400 font-bold">Arrow Keys</span>
              <p className="text-slate-300">Move spacecraft</p>
            </div>
            <div>
              <span className="text-lime-400 font-bold">Space Bar</span>
              <p className="text-slate-300">Shoot bullets</p>
            </div>
            <div>
              <span className="text-lime-400 font-bold">P / ESC</span>
              <p className="text-slate-300">Pause game</p>
            </div>
            <div>
              <span className="text-lime-400 font-bold">?debug=true</span>
              <p className="text-slate-300">Enable debug overlay</p>
            </div>
          </div>
        </div>

        {/* CTA Button */}
        <div className="mt-16">
          <Link
            href="/game"
            className="inline-block px-12 py-4 text-xl font-bold rounded bg-gradient-to-r from-cyan-500 to-lime-500 hover:from-cyan-400 hover:to-lime-400 text-slate-900 shadow-lg shadow-cyan-500/50 hover:shadow-lime-500/50 transition-all transform hover:scale-110"
          >
            START PLAYING NOW
          </Link>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-950/50 border-t border-slate-700 py-8 text-center text-slate-400 font-mono text-sm">
        <p>Space Shooter • Production-Grade Game Engine • Built with TypeScript & Canvas API</p>
        <p className="mt-2 text-xs">Check the GitHub repository for source code and documentation</p>
      </footer>
    </main>
  );
}
