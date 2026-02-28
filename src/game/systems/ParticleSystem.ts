import { Explosion } from '../entities/Explosion';
import { ObjectPool } from '../utils/ObjectPool';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  type: 'spark' | 'smoke' | 'trail';
}

export class ParticleSystem {
  particles: Particle[] = [];
  explosions: Explosion[] = [];
  explosionPool: ObjectPool<Explosion>;
  maxParticles: number = 500;

  constructor() {
    this.explosionPool = new ObjectPool(() => new Explosion(), 50);
  }

  /**
   * Emit particles from a point
   */
  emit(
    x: number,
    y: number,
    count: number,
    type: 'spark' | 'smoke' | 'trail' = 'spark',
    color: string = '#ffff00'
  ): void {
    if (this.particles.length + count > this.maxParticles) {
      return; // Skip if too many particles
    }

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = type === 'smoke' ? 50 : 150 + Math.random() * 100;

      const particle: Particle = {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: type === 'smoke' ? 1.5 : 0.5 + Math.random() * 0.3,
        maxLife: type === 'smoke' ? 1.5 : 0.5 + Math.random() * 0.3,
        size: type === 'smoke' ? 8 : 4,
        color,
        type,
      };

      this.particles.push(particle);
    }
  }

  /**
   * Create explosion effect
   */
  spawnExplosion(x: number, y: number, particleCount: number = 12, color: string = '#ff6600'): void {
    const explosion = this.explosionPool.acquire();
    if (explosion) {
      explosion.spawn(x, y, particleCount, color);
      this.explosions.push(explosion);
    }
  }

  /**
   * Update all particles and explosions
   */
  update(deltaTime: number): void {
    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];

      // Update position
      p.x += p.vx * deltaTime;
      p.y += p.vy * deltaTime;

      // Apply gravity and drag
      if (p.type !== 'trail') {
        p.vy += 200 * deltaTime; // gravity
        p.vx *= 0.98; // drag
        p.vy *= 0.98;
      }

      // Decrease life
      p.life -= deltaTime;

      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Update explosions
    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const exp = this.explosions[i];
      exp.update(deltaTime);

      if (!exp.isActive) {
        this.explosionPool.release(exp);
        this.explosions.splice(i, 1);
      }
    }
  }

  /**
   * Render all particles and explosions
   */
  render(ctx: CanvasRenderingContext2D): void {
    // Render particles
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;

      if (p.type === 'trail') {
        ctx.fillRect(p.x - 1, p.y - 4, 2, 8);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();

        // Add glow
        ctx.globalAlpha = alpha * 0.2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }

    // Render explosions
    for (const exp of this.explosions) {
      exp.render(ctx);
    }
  }

  /**
   * Clear all particles
   */
  clear(): void {
    this.particles = [];
    this.explosions = [];
  }

  /**
   * Get particle count
   */
  getParticleCount(): number {
    return this.particles.length + this.explosions.reduce((sum, exp) => sum + exp.particles.length, 0);
  }
}
