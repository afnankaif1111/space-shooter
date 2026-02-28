/**
 * PowerUp.ts - Power-up collectibles
 * 
 * Spawns on enemy death, can be collected for temporary buffs.
 * Types: Rapid Fire, Shield, Double Laser
 */

import { Entity } from './Entity';
import { GameConfig } from '../config/GameConfig';

export enum PowerUpType {
  RAPID_FIRE = 'rapidFire',
  SHIELD = 'shield',
  DOUBLE_LASER = 'doubleLaser',
}

export class PowerUp extends Entity {
  type: PowerUpType;
  private floatTimer: number = 0;
  private duration: number = 10; // seconds before it disappears
  private rotationSpeed: number = 5; // radians per second
  private lifetime: number = 0;

  constructor(type: PowerUpType = PowerUpType.RAPID_FIRE) {
    super(`powerup-${type}`);
    this.type = type;
    this.width = 24;
    this.height = 24;
    this.setupByType();
  }

  private setupByType(): void {
    switch (this.type) {
      case PowerUpType.RAPID_FIRE:
        this.color = '#ffff00';
        this.duration = 8;
        break;
      case PowerUpType.SHIELD:
        this.color = '#00ffff';
        this.duration = 10;
        break;
      case PowerUpType.DOUBLE_LASER:
        this.color = '#ff00ff';
        this.duration = 7;
        break;
    }
  }

  reset(): void {
    super.reset();
    this.floatTimer = 0;
    this.lifetime = 0;
    this.rotationSpeed = 5;
  }

  /**
   * Initialize power-up at position
   */
  initAt(x: number, y: number, type: PowerUpType): void {
    this.reset();
    this.x = x - this.width / 2;
    this.y = y;
    this.type = type;
    this.setupByType();
    this._active = true;

    // Slight random velocity
    this.velocityX = (Math.random() - 0.5) * 100;
    this.velocityY = -150; // Spawn upwards
  }

  /**
   * Get power-up type
   */
  getType(): PowerUpType {
    return this.type;
  }

  /**
   * Get power-up duration
   */
  getDuration(): number {
    return this.duration;
  }

  update(deltaTime: number): void {
    this.lifetime += deltaTime;
    this.floatTimer += deltaTime;

    // Decelerate movement
    this.velocityX *= 0.95;
    this.velocityY *= 0.95;

    // Add floating motion
    this.velocityY += Math.sin(this.floatTimer * 3) * 50 * deltaTime;

    // Update position
    this.x += this.velocityX * deltaTime;
    this.y += this.velocityY * deltaTime;

    // Update rotation
    this.rotation += this.rotationSpeed * deltaTime;

    // Check if power-up has expired
    if (this.lifetime >= this.duration) {
      this._active = false;
    }

    // Check if off-screen
    if (
      this.y > GameConfig.INTERNAL_HEIGHT + 50 ||
      this.x < -50 ||
      this.x > GameConfig.INTERNAL_WIDTH + 50
    ) {
      this._active = false;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { centerX, centerY } = this.getBounds();

    // Draw outer glow that pulses
    const pulseFactor = 0.5 + 0.5 * Math.sin(this.floatTimer * 4);
    ctx.fillStyle = this.color;
    ctx.globalAlpha = 0.2 * pulseFactor;
    ctx.beginPath();
    ctx.arc(centerX, centerY, this.width + 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1.0;

    // Draw rotating container
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(this.rotation);

    switch (this.type) {
      case PowerUpType.RAPID_FIRE:
        this.drawRapidFireIcon(ctx);
        break;
      case PowerUpType.SHIELD:
        this.drawShieldIcon(ctx);
        break;
      case PowerUpType.DOUBLE_LASER:
        this.drawDoubleLaserIcon(ctx);
        break;
    }

    ctx.restore();

    // Draw expiration indicator
    if (this.lifetime > this.duration * 0.5) {
      const timeLeft = (this.duration - this.lifetime) / (this.duration * 0.5);
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 1;
      ctx.globalAlpha = timeLeft * 0.5;
      ctx.beginPath();
      ctx.arc(centerX, centerY, this.width / 2 + 4, 0, Math.PI * 2 * timeLeft);
      ctx.stroke();
      ctx.globalAlpha = 1.0;
    }
  }

  private drawRapidFireIcon(ctx: CanvasRenderingContext2D): void {
    // Draw bullets icon
    ctx.fillStyle = this.color;

    // Three bullets stacked
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(-1, -8 + i * 4, 2, 3);
    }

    // Outer circle
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
    ctx.stroke();
  }

  private drawShieldIcon(ctx: CanvasRenderingContext2D): void {
    // Draw shield
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(6, -8);
    ctx.lineTo(8, 0);
    ctx.lineTo(8, 6);
    ctx.arc(0, 6, 8, 0, Math.PI, true);
    ctx.lineTo(-8, 6);
    ctx.lineTo(-8, 0);
    ctx.closePath();
    ctx.fill();

    // Checkmark
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, 2);
    ctx.lineTo(-1, 5);
    ctx.lineTo(4, -2);
    ctx.stroke();
  }

  private drawDoubleLaserIcon(ctx: CanvasRenderingContext2D): void {
    // Draw two bullets
    ctx.fillStyle = this.color;

    // Left bullet
    ctx.fillRect(-6, -8, 2, 12);

    // Right bullet
    ctx.fillRect(4, -8, 2, 12);

    // Arc between them
    ctx.strokeStyle = this.color;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }
}
