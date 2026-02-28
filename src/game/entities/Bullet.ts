/**
 * Bullet.ts - Player bullet projectile
 * 
 * Fast-moving projectile that damages enemies.
 * Uses object pooling for performance.
 */

import { Entity } from './Entity';
import { GameConfig } from '../config/GameConfig';

export class Bullet extends Entity {
  private damage: number = 20;
  private owner: string = 'player'; // Track who fired this bullet

  constructor() {
    super('bullet');
    this.width = GameConfig.BULLET_WIDTH;
    this.height = GameConfig.BULLET_HEIGHT;
    this.color = '#00ff00';
  }

  reset(): void {
    super.reset();
    this.damage = 20;
    this.owner = 'player';
    this.velocityX = 0;
    this.velocityY = -GameConfig.BULLET_SPEED;
  }

  /**
   * Initialize bullet from player position
   */
  initFromPlayer(x: number, y: number, damage: number = 20): void {
    this.reset();
    this.x = x - this.width / 2;
    this.y = y;
    this.damage = damage;
    this.owner = 'player';
    this._active = true;
  }

  /**
   * Initialize enemy bullet
   */
  initEnemyBullet(x: number, y: number, directionX: number, directionY: number, speed: number = 300): void {
    this.reset();
    this.x = x - this.width / 2;
    this.y = y;
    this.damage = 10;
    this.owner = 'enemy';
    this.color = '#ff0088';

    // Normalize direction
    const length = Math.sqrt(directionX * directionX + directionY * directionY);
    if (length > 0) {
      this.velocityX = (directionX / length) * speed;
      this.velocityY = (directionY / length) * speed;
    }

    this._active = true;
  }

  /**
   * Get bullet damage
   */
  getDamage(): number {
    return this.damage;
  }

  /**
   * Get bullet owner
   */
  getOwner(): string {
    return this.owner;
  }

  update(deltaTime: number): void {
    // Update position
    this.x += this.velocityX * deltaTime;
    this.y += this.velocityY * deltaTime;

    // Check if bullet is off-screen and deactivate
    const isOffScreen =
      this.y < -50 ||
      this.y > GameConfig.INTERNAL_HEIGHT + 50 ||
      this.x < -50 ||
      this.x > GameConfig.INTERNAL_WIDTH + 50;

    if (isOffScreen) {
      this._active = false;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { x, y } = this.getBounds();

    // Draw bullet glow
    ctx.fillStyle = this.color;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.arc(x + this.width / 2, y + this.height / 2, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // Draw bullet core
    ctx.fillStyle = this.color;
    ctx.fillRect(x, y, this.width, this.height);

    // Draw trail effect
    ctx.strokeStyle = this.color;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + this.width / 2, y + this.height);
    ctx.lineTo(x + this.width / 2, y + this.height + 20);
    ctx.stroke();
    ctx.globalAlpha = 1.0;
  }
}
