/**
 * Entity.ts - Base class for all game entities
 * 
 * Provides common functionality for all game objects.
 * Follows poolable pattern for efficient memory usage.
 */

import { Poolable } from '../utils/ObjectPool';

export abstract class Entity implements Poolable {
  // Position and movement
  x: number = 0;
  y: number = 0;
  velocityX: number = 0;
  velocityY: number = 0;

  // Dimensions
  width: number = 0;
  height: number = 0;

  // State
  protected _active: boolean = false;
  protected health: number = 100;
  protected maxHealth: number = 100;
  protected isDamaged: boolean = false;
  protected damageFlashTime: number = 0;

  // Rendering
  protected color: string = '#00ff88';
  protected rotation: number = 0;

  // Unique identifier
  id: string;

  constructor(id: string = '') {
    this.id = id || `entity-${Math.random()}`;
  }

  /**
   * Initialize entity after pool acquire
   */
  reset(): void {
    this.x = 0;
    this.y = 0;
    this.velocityX = 0;
    this.velocityY = 0;
    this.health = this.maxHealth;
    this.isDamaged = false;
    this.damageFlashTime = 0;
    this.rotation = 0;
  }

  /**
   * Update entity state
   */
  abstract update(deltaTime: number): void;

  /**
   * Render entity
   */
  abstract render(ctx: CanvasRenderingContext2D): void;

  /**
   * Set active state (for pooling)
   */
  setActive(active: boolean): void {
    this._active = active;
  }

  /**
   * Check if entity is active
   */
  isActive(): boolean {
    return this._active;
  }

  /**
   * Get entity bounds
   */
  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: this.width,
      height: this.height,
      left: this.x,
      right: this.x + this.width,
      top: this.y,
      bottom: this.y + this.height,
      centerX: this.x + this.width / 2,
      centerY: this.y + this.height / 2,
    };
  }

  /**
   * Take damage
   */
  takeDamage(amount: number): boolean {
    this.health = Math.max(0, this.health - amount);
    this.isDamaged = true;
    this.damageFlashTime = 0.1; // Flash for 0.1 seconds

    return this.isDead();
  }

  /**
   * Heal entity
   */
  heal(amount: number): void {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  /**
   * Check if entity is dead
   */
  isDead(): boolean {
    return this.health <= 0;
  }

  /**
   * Get health percentage (0-1)
   */
  getHealthPercent(): number {
    return this.maxHealth > 0 ? Math.max(0, this.health / this.maxHealth) : 1;
  }

  /**
   * Get current health
   */
  getHealth(): number {
    return this.health;
  }

  /**
   * Get max health
   */
  getMaxHealth(): number {
    return this.maxHealth;
  }

  /**
   * Check collision with another entity
   */
  checkCollision(other: Entity): boolean {
    return (
      this.x < other.x + other.width &&
      this.x + this.width > other.x &&
      this.y < other.y + other.height &&
      this.y + this.height > other.y
    );
  }

  /**
   * Get distance to another entity
   */
  getDistance(other: Entity): number {
    const dx = this.getBounds().centerX - other.getBounds().centerX;
    const dy = this.getBounds().centerY - other.getBounds().centerY;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Get direction towards another entity
   */
  getDirectionTo(other: Entity): { x: number; y: number } {
    const bounds = this.getBounds();
    const otherBounds = other.getBounds();
    const dx = otherBounds.centerX - bounds.centerX;
    const dy = otherBounds.centerY - bounds.centerY;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist === 0) return { x: 0, y: 0 };

    return {
      x: dx / dist,
      y: dy / dist,
    };
  }

  /**
   * Update damage flash effect
   */
  protected updateDamageFlash(deltaTime: number): void {
    if (this.isDamaged) {
      this.damageFlashTime -= deltaTime;
      if (this.damageFlashTime <= 0) {
        this.isDamaged = false;
      }
    }
  }

  /**
   * Draw entity with optional damage flash
   */
  protected drawWithDamageFlash(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    color: string
  ): void {
    let drawColor = color;

    if (this.isDamaged) {
      // Flash white when damaged
      drawColor = '#ffffff';
    }

    ctx.fillStyle = drawColor;
    ctx.fillRect(x, y, width, height);
  }

  /**
   * Destroy entity (cleanup)
   */
  destroy(): void {
    // Override in subclasses if needed
  }
}
