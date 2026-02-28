import { Entity } from './Entity';
import { GameConfig } from '../config/GameConfig';

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  angle: number;
  angularVelocity: number;
  color: string;
}

export class Explosion extends Entity {
  particles: Particle[] = [];
  isActive: boolean = false;

  constructor() {
    super('explosion');
  }

  spawn(x: number, y: number, particleCount: number = 12, color: string = '#00ff00'): void {
    this.x = x;
    this.y = y;
    this.particles = [];
    this.isActive = true;

    // Create particles in a radial burst pattern
    for (let i = 0; i < particleCount; i++) {
      const angle = (i / particleCount) * Math.PI * 2;
      const speed = 150 + Math.random() * 150;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;

      this.particles.push({
        x,
        y,
        vx,
        vy,
        life: 0.6 + Math.random() * 0.4,
        maxLife: this.particles[i]?.maxLife || 0.6 + Math.random() * 0.4,
        size: 4 + Math.random() * 6,
        angle: Math.random() * Math.PI * 2,
        angularVelocity: (Math.random() - 0.5) * 360,
        color,
      });
    }
  }

  update(deltaTime: number): void {
    if (!this.isActive) return;

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];

      // Update position
      particle.x += particle.vx * deltaTime;
      particle.y += particle.vy * deltaTime;

      // Apply gravity and drag
      particle.vy += 200 * deltaTime; // gravity
      particle.vx *= 0.98; // drag
      particle.vy *= 0.98;

      // Update rotation
      particle.angle += particle.angularVelocity * deltaTime;

      // Fade out life
      particle.life -= deltaTime;

      if (particle.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Mark as inactive when all particles are gone
    if (this.particles.length === 0) {
      this.isActive = false;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    if (!this.isActive) return;

    for (const particle of this.particles) {
      const alpha = particle.life / particle.maxLife;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(particle.x, particle.y);
      ctx.rotate((particle.angle * Math.PI) / 180);

      ctx.fillStyle = particle.color;
      ctx.fillRect(-particle.size / 2, -particle.size / 2, particle.size, particle.size);

      // Add glow effect
      ctx.fillStyle = particle.color;
      ctx.globalAlpha = alpha * 0.3;
      ctx.fillRect(-particle.size, -particle.size, particle.size * 2, particle.size * 2);

      ctx.restore();
    }
  }

  reset(): void {
    this.particles = [];
    this.isActive = false;
  }
}
