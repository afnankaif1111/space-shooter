# Space Shooter - Quick Start Guide

## 🚀 Play Immediately

The game is ready to play! Just run:

```bash
pnpm dev
```

Then open: **http://localhost:3000/game**

## 📋 What You'll See

### Landing Page (http://localhost:3000)
- Project overview
- Feature highlights
- Tech stack
- Play button

### Game Page (http://localhost:3000/game)
- Full-screen Canvas game
- Menu state
- Play button to start

## 🎮 How to Play

### Controls
| Key | Action |
|-----|--------|
| ⬆️ ⬇️ ⬅️ ➡️ | Move spacecraft |
| Space | Shoot |
| P / ESC | Pause |

### Objective
- Destroy enemies
- Survive waves
- Reach the highest level
- Build combo multipliers

### Scoring
- Basic enemy: 100 points
- Zigzag enemy: 125 points
- Tank enemy: 200 points
- Shooter enemy: 150 points
- Boss enemy: 500 points
- **Combo multiplier**: Each consecutive kill increases multiplier

## 🔧 Configuration

To adjust gameplay, edit: `src/game/config/GameConfig.ts`

### Common Adjustments

**Make it Easier**
```typescript
PLAYER_SPEED: 400           // Faster player (default: 300)
ENEMY_SPAWN_INTERVAL: 3     // Spawn slower (default: 1.5)
DIFFICULTY_CURVE: [0.8, 1.0, 1.2, 1.5]  // Less scaling
```

**Make it Harder**
```typescript
PLAYER_SPEED: 200           // Slower player
ENEMY_SPAWN_INTERVAL: 0.8   // Spawn faster
DIFFICULTY_CURVE: [1.5, 2.0, 2.5, 3.0]  // More scaling
```

**Visual Effects**
```typescript
SCREEN_SHAKE_INTENSITY: 1.0      // More shaking
CAMERA_ZOOM_BOSS_KILL: 1.5       // Bigger zoom
SLOW_MO_DURATION: 0.5            // Longer slow-mo
```

## 🐛 Debug Mode

Add `?debug=true` to the URL to see metrics:

```
http://localhost:3000/game?debug=true
```

Shows in real-time:
- FPS counter
- Entity count (enemies, bullets, particles)
- Object pool usage
- Memory stats

## 📁 Project Structure

```
src/game/
├── config/       GameConfig (all settings)
├── core/         Game loop, states, rendering
├── entities/     Player, enemies, bullets
├── systems/      Collision, spawning, particles
├── utils/        Pooling, audio, assets
└── states/       Menu, playing, paused, gameover

src/components/
└── React UI for menus and HUD

app/
├── page.tsx      Landing page
└── game/page.tsx Game page
```

## 🎯 Key Features

### Gameplay
- 4 enemy types (Basic, Zigzag, Tank, Shooter)
- Boss waves every 5 levels
- 3 power-ups (Rapid Fire, Shield, Double Laser)
- Combo multiplier system
- Progressive difficulty

### Technical
- 60 FPS performance
- Object pooling (zero GC)
- Spatial partitioning (fast collision)
- Event-driven architecture
- Full TypeScript strict mode

### Visual
- Cyberpunk aesthetic
- Screen shake effects
- Camera zoom on boss death
- Particle explosions
- Post-processing effects

## 📊 Performance

Expected performance on modern machines:
- **60 FPS** stable
- **100+ enemies** at once
- **Zero garbage collection** during gameplay
- **<16ms frame time**

Monitor with debug mode or Chrome DevTools Performance tab.

## 🔄 Build & Deploy

### Development
```bash
pnpm dev
```

### Production Build
```bash
pnpm build
pnpm start
```

### Deploy to Vercel
```bash
# Push to GitHub, then:
vercel
```

## 🎓 Learning Resources

### Understand the Code

1. **Start with Game.ts** - Main entry point
   - See how everything connects
   - Understand initialization flow

2. **Check StateMachine.ts** - State pattern
   - Menu → Playing → Paused → GameOver
   - Lifecycle hooks pattern

3. **Read PlayingState.ts** - Main gameplay
   - Entity management
   - Collision detection
   - Event emission

4. **Study Camera.ts** - Viewport management
   - Screen shake implementation
   - Zoom transitions

### Key Concepts

**Object Pooling** (`utils/ObjectPool.ts`)
- Pre-allocate objects
- Reuse instead of creating new
- Eliminates garbage collection

**Spatial Partitioning** (`systems/SpatialHash.ts`)
- Grid-based collision optimization
- O(n) instead of O(n²)

**Event Bus** (`core/EventBus.ts`)
- Pub/Sub pattern
- Decouple systems
- Easy to extend

**Configuration** (`config/GameConfig.ts`)
- All settings in one place
- Easy to tune
- Designer-friendly

## 🎨 Customization

### Change Colors

Edit `src/components/*.tsx` for UI colors:
```css
text-cyan-400    /* Cyan primary */
text-lime-400    /* Green accent */
text-slate-900   /* Dark background */
```

### Add New Enemy Type

1. Create new class in `entities/Enemy.ts`
```typescript
export class CustomEnemy extends Enemy {
  update(deltaTime: number) {
    // Your custom behavior
  }
}
```

2. Add to `systems/SpawnSystem.ts`
```typescript
case 'custom':
  return new CustomEnemy(x, y);
```

### Add New Power-Up

1. Extend `entities/PowerUp.ts`
2. Add case to `PlayingState.applyPowerUp()`
3. Update spawn chance in `SpawnSystem.ts`

## 📚 Documentation

- **README.md** - Full feature list & guide
- **ARCHITECTURE.md** - Deep technical dive
- **PROJECT_SUMMARY.md** - Project overview
- **QUICK_START.md** - This file

## 🤔 Troubleshooting

### Game Not Loading
```
1. Check browser console for errors
2. Make sure canvas element exists
3. Check that /public/assets images exist
```

### Low FPS
```
1. Enable debug mode to see entity count
2. Reduce enemy spawn rate in GameConfig
3. Check GPU usage in DevTools
```

### Audio Not Working
```
1. Click anywhere on page (browser requirement)
2. Check browser allows autoplay
3. Verify AudioContext is initialized
```

### Responsive Issues
```
1. Check viewport meta tags in layout.tsx
2. Verify canvas scaling in GameContainer.tsx
3. Test with different window sizes
```

## 🚀 Next Steps

### To Learn More
1. Read the architecture documentation
2. Explore the source code structure
3. Study the TypeScript interfaces
4. Debug gameplay with debug mode

### To Extend
1. Add new enemy types
2. Create new power-ups
3. Implement leaderboard
4. Add mobile controls
5. Create level editor

### To Deploy
1. Build for production: `pnpm build`
2. Deploy to Vercel/Netlify
3. Share with friends
4. Add to portfolio

## 📞 Support

For issues or questions:
1. Check the documentation
2. Look at similar code sections
3. Use browser DevTools to debug
4. Review ARCHITECTURE.md for patterns

## 🎉 Have Fun!

This is a fully playable, production-grade game. Enjoy!

**Pro tip**: Enable debug mode and try different GameConfig values to find your preferred difficulty balance.

---

Built with TypeScript, Canvas, and ❤️
