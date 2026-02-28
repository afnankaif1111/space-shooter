/**
 * Player.ts - Player spacecraft entity
 * 
 * Handles player movement, shooting, and power-up effects.
 */

import { Entity } from './Entity';
import { GameConfig } from '../config/GameConfig';
import { eventBus, GameEvents } from '../core/EventBus';

export class Player extends Entity {
  // Movement
  private targetVelocityX: number = 0;
  private targetVelocityY: number = 0;

  // Shooting
  private shootCooldown: number = 0;
  private fireRate: number = GameConfig.FIRE_RATE;

  // Power-ups
  private rapidFireTimer: number = 0;
  private shieldTimer: number = 0;
  private doubleLaserTimer: number = 0;

  // Visual
  private thrustParticles: boolean = false;

  constructor() {
    super('player');
    this.width = GameConfig.PLAYER_WIDTH;
    this.height = GameConfig.PLAYER_HEIGHT;
    this.maxHealth = GameConfig.PLAYER_MAX_HEALTH;
    this.health = this.maxHealth;
    this.color = '#00ff88';
  }

  reset(): void {
    super.reset();
    this.x = GameConfig.INTERNAL_WIDTH / 2 - this.width / 2;
    this.y = GameConfig.INTERNAL_HEIGHT - 100;
    this.targetVelocityX = 0;
    this.targetVelocityY = 0;
    this.shootCooldown = 0;
    this.fireRate = GameConfig.FIRE_RATE;
    this.rapidFireTimer = 0;
    this.shieldTimer = 0;
    this.doubleLaserTimer = 0;
    this.health = this.maxHealth;
  }

  /**
   * Set movement input
   */
  setMovement(x: number, y: number): void {
    this.targetVelocityX = x * GameConfig.PLAYER_SPEED;
    this.targetVelocityY = y * GameConfig.PLAYER_SPEED;
  }

  /**
   * Check if player can shoot
   */
  canShoot(): boolean {
    return this.shootCooldown <= 0;
  }

  /**
   * Trigger a shot
   */
  shoot(): void {
    if (this.canShoot()) {
      this.shootCooldown = this.fireRate;
      eventBus.emit(GameEvents.BULLET_FIRED, { x: this.getBounds().centerX, y: this.y });
    }
  }

  /**
   * Apply rapid fire power-up
   */
  applyRapidFire(duration: number): void {
    this.rapidFireTimer = duration;
    this.fireRate = GameConfig.FIRE_RATE_POWERUP;
    eventBus.emit(GameEvents.POWERUP_COLLECTED, { type: 'rapidFire' });
  }

  /**
   * Apply shield power-up
   */
  applyShield(duration: number): void {
    this.shieldTimer = duration;
    eventBus.emit(GameEvents.POWERUP_COLLECTED, { type: 'shield' });
  }

  /**
   * Apply double laser power-up
   */
  applyDoubleLaser(duration: number): void {
    this.doubleLaserTimer = duration;
    eventBus.emit(GameEvents.POWERUP_COLLECTED, { type: 'doubleLaser' });
  }

  /**
   * Take damage with shield protection
   */
  takeDamage(amount: number): boolean {
    // Shield absorbs one hit
    if (this.shieldTimer > 0) {
      this.shieldTimer = 0;
      return false; // No damage taken
    }

    const wasDead = this.isDead();
    super.takeDamage(amount);

    if (!wasDead && this.isDead()) {
      eventBus.emit(GameEvents.PLAYER_DIED);
    } else if (amount > 0) {
      eventBus.emit(GameEvents.PLAYER_DAMAGED, { health: this.health });
    }

    return this.isDead();
  }

  /**
   * Check if player has shield active
   */
  hasShield(): boolean {
    return this.shieldTimer > 0;
  }

  /**
   * Check if player has rapid fire active
   */
  hasRapidFire(): boolean {
    return this.rapidFireTimer > 0;
  }

  /**
   * Check if player has double laser active
   */
  hasDoubleLaser(): boolean {
    return this.doubleLaserTimer > 0;
  }

  /**
   * Get laser positions (center or double)
   */
  getLaserPositions(): Array<{ x: number; y: number }> {
    if (this.doubleLaserTimer > 0) {
      return [
        { x: this.x + this.width * 0.35, y: this.y },
        { x: this.x + this.width * 0.65, y: this.y },
      ];
    }
    return [{ x: this.getBounds().centerX, y: this.y }];
  }

  update(deltaTime: number): void {
    // Update movement with acceleration/deceleration
    const acceleration = GameConfig.PLAYER_ACCELERATION * deltaTime;

    // Interpolate velocity towards target
    this.velocityX = this.targetVelocityX;
    this.velocityY = this.targetVelocityY;

    // Update position
    this.x += this.velocityX * deltaTime;
    this.y += this.velocityY * deltaTime;

    // Clamp to bounds
    this.x = Math.max(0, Math.min(this.x, GameConfig.INTERNAL_WIDTH - this.width));
    this.y = Math.max(0, Math.min(this.y, GameConfig.INTERNAL_HEIGHT - this.height));

    // Update shooting cooldown
    if (this.shootCooldown > 0) {
      this.shootCooldown -= deltaTime;
    }

    // Update power-up timers
    if (this.rapidFireTimer > 0) {
      this.rapidFireTimer -= deltaTime;
      if (this.rapidFireTimer <= 0) {
        this.fireRate = GameConfig.FIRE_RATE;
      }
    }

    if (this.shieldTimer > 0) {
      this.shieldTimer -= deltaTime;
    }

    if (this.doubleLaserTimer > 0) {
      this.doubleLaserTimer -= deltaTime;
    }

    // Update damage flash
    this.updateDamageFlash(deltaTime);
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { x, y, centerX, centerY } = this.getBounds();

    // Draw shield if active
    if (this.hasShield()) {
      ctx.strokeStyle = '#00ffff';
      ctx.lineWidth = 2;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, this.width / 2 + 5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1.0;
    }

    // Draw player body
    let color = this.color;
    if (this.isDamaged) {
      color = '#ff88ff'; // Magenta when damaged
    }

    ctx.fillStyle = color;
    ctx.beginPath();
    // Simple rocket shape - triangle pointing up
    ctx.moveTo(centerX, y);
    ctx.lineTo(x + this.width, y + this.height);
    ctx.lineTo(centerX, y + this.height * 0.6);
    ctx.lineTo(x, y + this.height);
    ctx.closePath();
    ctx.fill();

    // Draw glow effect
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.globalAlpha = 1.0;

    // Draw thrust if moving
    if (Math.abs(this.velocityY) > 0 || Math.abs(this.velocityX) > 0) {
      this.drawThrust(ctx, centerX, y + this.height);
    }

    // Draw health indicator (simple health bar above player)
    this.drawHealthBar(ctx, x, y - 10);
  }

  private drawThrust(ctx: CanvasRenderingContext2D, centerX: number, baseY: number): void {
    ctx.fillStyle = 'rgba(255, 100, 0, 0.6)';
    ctx.beginPath();
    ctx.moveTo(centerX - 5, baseY);
    ctx.lineTo(centerX + 5, baseY);
    ctx.lineTo(centerX, baseY + 15);
    ctx.closePath();
    ctx.fill();
  }

  private drawHealthBar(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const barWidth = this.width;
    const barHeight = 3;

    // Background
    ctx.fillStyle = '#333333';
    ctx.fillRect(x, y, barWidth, barHeight);

    // Health bar
    const healthPercent = this.getHealthPercent();
    const color = healthPercent > 0.5 ? '#00ff88' : '#ff8800';
    ctx.fillStyle = color;
    ctx.fillRect(x, y, barWidth * healthPercent, barHeight);
  }
}
