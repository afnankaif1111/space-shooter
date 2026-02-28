# Space Shooter - Production-Grade Game Engine

A high-performance retro arcade space shooter built with Canvas API and TypeScript. This project demonstrates senior-level game development architecture patterns used in AAA game engines.

## 🎮 Features

- **60 FPS Stable Performance** - Optimized rendering pipeline with object pooling
- **Multiple Enemy Types** - Basic, Zigzag, Tank, Shooter, and Boss variants
- **Boss Waves** - Epic boss encounters every 5 levels with unique attack patterns
- **Power-Up System** - Rapid Fire, Shield, Double Laser mechanics
- **Progressive Difficulty** - Scaling curves adjustable via GameConfig
- **Advanced Visuals** - Screen shake, camera zoom, slow-motion effects, post-processing
- **Professional Audio** - Web Audio API with volume mixing and fade transitions
- **Debug Mode** - Real-time metrics (?debug=true URL parameter)

## 🏗️ Architecture Overview

### Finite State Machine (FSM)
Clean state management with lifecycle hooks following AAA engine patterns:
```typescript
- onEnter(): Initialize state resources
- update(deltaTime): Update state logic
- render(): Render state to canvas
- onExit(): Clean up resources
```

States: Menu → Playing → Paused → GameOver

### Core Systems

**Game Loop** (`Loop.ts`)
- 60 FPS target with delta-time independent movement
- RequestAnimationFrame synchronized rendering
- Automatic pause when tab is inactive

**Renderer** (`Renderer.ts`)
- Canvas 2D rendering pipeline
- Camera system with viewport transforms
- Layer-based rendering (background, game, UI)
- Post-processing effects pipeline

**Camera** (`Camera.ts`)
- Screen shake effects (damage feedback)
- Zoom transitions (boss death slow-motion)
- Viewport offset (future panning)
- Separate world/screen coordinate systems

**Input** (`Input.ts`)
- Arrow keys for movement
- Space bar for shooting
- P/ESC for pause
- Keyboard state tracking with immediate response

### Performance Optimizations

**Object Pooling** (`ObjectPool.ts`)
- Pre-allocated bullet instances (eliminates GC pauses)
- Pre-allocated explosion instances
- Automatic acquire/release lifecycle
- Zero allocation per frame during gameplay

**Spatial Partitioning** (`SpatialHash.ts`)
- Grid-based collision detection
- O(n) collision checks vs O(n²) naive approach
- Configurable grid cell size
- Shows algorithmic thinking for scalability

**Entity Management**
- Fixed entity arrays with pre-allocated capacity
- Efficient iteration without re-allocation
- Pooled particle system
- Off-screen entity culling

### Entity Architecture

**Entity Base Class** (`Entity.ts`)
- Position, velocity, health, damage
- Collision radius (circle-based)
- Sprite rendering with image caching
- Common physics (gravity, bounds checking)

**Player** (`Player.ts`)
- Smooth acceleration-based movement
- Fire rate management and cooldown
- Power-up effects with timers
- Health/shield system

**Enemy Types** (`Enemy.ts`)
- **BasicEnemy**: Straightforward downward movement
- **ZigzagEnemy**: Zigzag pattern for dodge challenges
- **TankEnemy**: Increased health, stronger resistance
- **ShooterEnemy**: Fires back at player
- **BossEnemy**: Complex patterns, significant threat

**Projectiles** (`Bullet.ts`)
- Player bullets with consistent speed
- Pooled for efficiency
- Collision triggers and cleanup

**Power-Ups** (`PowerUp.ts`)
- Rapid Fire (2x fire rate)
- Shield (damage absorption)
- Double Laser (split shot)
- Physics with acceleration/drag

**Particles** (`Explosion.ts`)
- Radial burst pattern
- Realistic physics (gravity, drag)
- Fade-out lifecycle
- Pooled for zero allocation

### Game Systems

**GameConfig** (`config/GameConfig.ts`)
- Centralized tuning parameters
- Player/enemy speeds, fire rates
- Difficulty scaling curves (0.8x - 2.0x)
- Visual effect intensities
- Screen dimensions (1280x720 internal)

**EventBus** (`EventBus.ts`)
- Publish-Subscribe system
- Decoupled state communication
- Event history for debugging
- Type-safe event emission

**SpawnSystem** (`SpawnSystem.ts`)
- Wave-based enemy generation
- Difficulty-adjusted spawning
- Boss wave logic
- Score calculation with combo multiplier

**CollisionSystem** (`CollisionSystem.ts`)
- Circle-based collision detection (O(1) per pair)
- AABB rectangle collision
- Distance calculations
- Screen bounds checking

**ParticleSystem** (`ParticleSystem.ts`)
- Pooled particle effects
- Multiple particle types (spark, smoke, trail)
- Gravity and drag simulation
- Pooled explosion integration

**PostProcessing** (`PostProcessing.ts`)
- Offscreen rendering pipeline
- Bloom effect (glow accumulation)
- Scanline effect (CRT aesthetic)
- Chromatic aberration
- Vignette darkening

**SoundManager** (`SoundManager.ts`)
- Web Audio API wrapper
- Audio context auto-resume
- Volume mixing groups (SFX/Music)
- Fade in/out transitions
- Sound effect pooling

## 🎮 Gameplay Mechanics

### Progression
- **Levels** increase enemy spawn rate and health
- **Difficulty Curve** scales all parameters (0.8x - 2.0x multiplier)
- **Boss Waves** every 5 levels with unique patterns
- **Score Multiplier** based on active combo counter

### Combat
- **Player Health**: 3 hearts (represented as stars)
- **Collision Damage**: Takes damage from enemy contact
- **Shooting**: Continuous fire with cooldown management
- **Damage Feedback**: Screen shake intensity increases with danger

### Power-Ups
- **Spawn Chance**: 15% on basic enemy kills, 50% on bosses
- **Duration**: 5 seconds per active power-up
- **Visual Indicator**: Glow effect on player
- **Stacking**: Multiple power-ups can be active

### Combo System
- **Activation**: Increases on each consecutive kill
- **Multiplier**: Score multiplied by combo count
- **Decay**: Resets after 2 seconds without kills
- **Visual Feedback**: Large pulsing text overlay

## 📊 Performance Metrics

**Debug Mode** (?debug=true):
- Real-time FPS counter
- Active entity count (enemies, bullets, particles)
- Particle count breakdown
- Object pool usage (active instances)

Target metrics:
- 60 FPS stable with 100+ enemies
- <16ms frame time (60 FPS target)
- Zero memory allocations per frame
- <1MB object pool memory

## 🎨 Visual Style

**Cyberpunk Aesthetic**
- Neon cyan primary (#00ffff)
- Lime green accents (#00ff00)
- Deep slate backgrounds (#0a0e27)
- Glow effects on all interactive elements

**Effects**
- Screen shake on damage (intensity from GameConfig)
- Zoom transition on boss death (1.3x for 0.2s)
- Slow-motion kill effect (0.2s at 0.3x speed)
- Parallax scrolling background
- Chromatic aberration on screen effects

## 🔧 Configuration

### GameConfig Tuning

```typescript
// Player mechanics
PLAYER_SPEED: 300,        // pixels per second
FIRE_RATE: 0.1,          // seconds between shots
PLAYER_MAX_HEALTH: 3,    // hearts

// Enemy mechanics
ENEMY_SPAWN_INTERVAL: 1.5,     // seconds
BULLET_SPEED: 600,             // pixels/second
BASIC_ENEMY_HEALTH: 1,         // HP
TANK_ENEMY_HEALTH: 3,          // HP

// Difficulty
DIFFICULTY_CURVE: [1.0, 1.2, 1.5, 2.0],  // per level
MAX_LEVEL: 10,

// Visual effects
SCREEN_SHAKE_INTENSITY: 0.5,   // pixels
CAMERA_ZOOM_BOSS_KILL: 1.3,   // 30% zoom
SLOW_MO_DURATION: 0.2,         // seconds
SLOW_MO_TIMESCALE: 0.3,        // 0.3x speed

// Gameplay
COMBO_DECAY_RATE: 0.95,        // multiplier per second
POWERUP_SPAWN_CHANCE: 0.15,    // base chance
```

Adjust these values to fine-tune gameplay difficulty and feel.

## 🛠️ Installation & Development

### Prerequisites
- Node.js 16+
- pnpm (or npm/yarn)

### Setup
```bash
# Install dependencies
pnpm install

# Run development server
pnpm dev

# Build for production
pnpm build
```

### Playing
- Navigate to `/game` route
- Controls: Arrow keys to move, Space to shoot
- Press P or ESC to pause
- Press Space in menus to start/restart

### Debug Mode
- Add `?debug=true` to URL
- Shows FPS, entity count, particle count
- Shows object pool usage

## 📁 File Structure

```
src/game/
├── config/GameConfig.ts           # All tunable parameters
├── core/
│   ├── Game.ts                   # Main orchestrator
│   ├── Loop.ts                   # Game loop (60 FPS)
│   ├── Renderer.ts               # Canvas rendering
│   ├── Camera.ts                 # Viewport management
│   ├── StateMachine.ts           # FSM implementation
│   ├── Input.ts                  # Keyboard input
│   └── EventBus.ts               # Pub/Sub system
├── entities/
│   ├── Entity.ts                 # Base class
│   ├── Player.ts                 # Player spacecraft
│   ├── Enemy.ts                  # Enemy types (4 variants + boss)
│   ├── Bullet.ts                 # Projectiles
│   ├── PowerUp.ts                # Power-up items
│   └── Explosion.ts              # Particle explosions
├── systems/
│   ├── CollisionSystem.ts        # Circle collision detection
│   ├── SpatialHash.ts            # Grid-based optimization
│   ├── SpawnSystem.ts            # Wave generation
│   ├── ParticleSystem.ts         # Particle management
│   └── PostProcessing.ts         # Visual filters
├── utils/
│   ├── ObjectPool.ts             # Pooled object allocation
│   ├── SoundManager.ts           # Audio management
│   └── AssetLoader.ts            # Image/audio loading
└── states/
    ├── MenuState.ts              # Main menu
    ├── PlayingState.ts           # Active gameplay
    ├── PausedState.ts            # Pause overlay
    └── GameOverState.ts          # Game over screen

components/
├── GameContainer.tsx             # React wrapper
├── GameMenu.tsx                  # Menu UI
├── GameHUD.tsx                   # In-game HUD
├── GameOver.tsx                  # Game over screen
└── DebugOverlay.tsx              # Debug metrics display
```

## 🏆 Portfolio Value

This project demonstrates:

1. **Senior-Level Architecture**
   - Finite State Machine pattern (AAA standard)
   - Separation of concerns across 15+ systems
   - Event-driven architecture

2. **Performance Expertise**
   - Object pooling eliminating GC pauses
   - Spatial partitioning for O(n) collision
   - Delta-time independent movement
   - Profile-guided optimization

3. **Game Development Knowledge**
   - Camera systems and viewport management
   - Particle effects and pooling
   - Input handling and responsiveness
   - Game state management

4. **Production Practices**
   - Centralized configuration system
   - Comprehensive error handling
   - Debug overlay with metrics
   - Responsive canvas scaling

5. **Code Quality**
   - TypeScript strict mode throughout
   - Clear class hierarchy
   - Well-documented systems
   - Modular, testable code

## 🚀 Future Enhancements

- **Additional Enemy Types**: Laser turrets, shield generators, homing missiles
- **Weapon System**: Multiple firing modes unlockable via power-ups
- **Leaderboard**: Score persistence via Supabase/Firebase
- **Mobile Support**: Touch controls with responsive design
- **Networking**: Multiplayer co-op via WebSockets
- **Procedural Generation**: Randomized level layouts
- **Advanced Audio**: Dynamic music adaptation based on gameplay

## 📝 License

MIT - Feel free to use this as a portfolio piece or starting point for your own games.

---

**Built with TypeScript, Canvas 2D API, and Next.js**
Production-grade game development in the browser.
# space-shooter
