/**
 * Enemy.ts - Enemy entities with multiple types
 * 
 * Supports: Basic, Zigzag, Tank, Shooter enemy types
 * Each type has unique behavior and difficulty scaling.
 */

import { Entity } from './Entity';
import { GameConfig } from '../config/GameConfig';
import { eventBus, GameEvents } from '../core/EventBus';

export enum EnemyType {
  BASIC = 'basic',
  ZIGZAG = 'zigzag',
  TANK = 'tank',
  SHOOTER = 'shooter',
}

export class Enemy extends Entity {
  type: EnemyType = EnemyType.BASIC;
  score: number = GameConfig.ENEMY_BASE_SCORE;
  protected level: number = 1;
  protected patternTimer: number = 0;

  constructor(type: EnemyType = EnemyType.BASIC) {
    super(`enemy-${type}`);
    this.type = type;
    this.width = GameConfig.ENEMY_WIDTH;
    this.height = GameConfig.ENEMY_HEIGHT;
    this.setupByType();
  }

  private setupByType(): void {
    switch (this.type) {
      case EnemyType.BASIC:
        this.color = '#ff0088';
        this.maxHealth = GameConfig.ENEMY_BASE_HEALTH;
        this.score = GameConfig.ENEMY_BASE_SCORE;
        break;

      case EnemyType.ZIGZAG:
        this.color = '#ff8800';
        this.maxHealth = GameConfig.ENEMY_BASE_HEALTH;
        this.score = Math.floor(GameConfig.ENEMY_BASE_SCORE * 1.5);
        break;

      case EnemyType.TANK:
        this.color = '#0088ff';
        this.width = GameConfig.ENEMY_WIDTH * 1.5;
        this.height = GameConfig.ENEMY_HEIGHT * 1.5;
        this.maxHealth = GameConfig.ENEMY_BASE_HEALTH * 3;
        this.score = GameConfig.ENEMY_BASE_SCORE * 3;
        break;

      case EnemyType.SHOOTER:
        this.color = '#ff00ff';
        this.maxHealth = GameConfig.ENEMY_BASE_HEALTH * 1.5;
        this.score = Math.floor(GameConfig.ENEMY_BASE_SCORE * 2);
        break;
    }

    this.health = this.maxHealth;
  }

  reset(): void {
    super.reset();
    this.patternTimer = 0;
  }

  setLevel(level: number): void {
    this.level = level;
    const difficulty = GameConfig.getDifficultyForLevel(level);
    this.velocityX = 0;
    this.velocityY = GameConfig.getEnemySpeed(level);
  }

  takeDamage(amount: number): boolean {
    const wasDead = this.isDead();
    super.takeDamage(amount);

    if (!wasDead && this.isDead()) {
      eventBus.emit(GameEvents.ENEMY_KILLED, {
        x: this.getBounds().centerX,
        y: this.getBounds().centerY,
        score: this.score,
        type: this.type,
      });
    }

    return this.isDead();
  }

  update(deltaTime: number): void {
    this.patternTimer += deltaTime;

    // Type-specific behavior
    switch (this.type) {
      case EnemyType.BASIC:
        this.updateBasic(deltaTime);
        break;
      case EnemyType.ZIGZAG:
        this.updateZigzag(deltaTime);
        break;
      case EnemyType.TANK:
        this.updateTank(deltaTime);
        break;
      case EnemyType.SHOOTER:
        this.updateShooter(deltaTime);
        break;
    }

    // Update position
    this.x += this.velocityX * deltaTime;
    this.y += this.velocityY * deltaTime;

    this.updateDamageFlash(deltaTime);
  }

  private updateBasic(deltaTime: number): void {
    // Straight down movement
    // Already set by setLevel
  }

  private updateZigzag(deltaTime: number): void {
    // Zigzag pattern
    const zigzagPeriod = 2;
    const zigzagAmount = 150; // pixels per second
    this.velocityX = Math.sin(this.patternTimer * Math.PI * 2 / zigzagPeriod) * zigzagAmount;
  }

  private updateTank(deltaTime: number): void {
    // Tank moves slowly but straight
    // Already set by setLevel
  }

  private updateShooter(deltaTime: number): void {
    // Shooter enemy fires bullets
    // Slightly randomized movement
    if (this.patternTimer % 2 < 1) {
      this.velocityX = 100;
    } else {
      this.velocityX = -100;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { x, y, centerX, centerY } = this.getBounds();

    switch (this.type) {
      case EnemyType.BASIC:
        this.renderBasic(ctx, x, y, centerX, centerY);
        break;
      case EnemyType.ZIGZAG:
        this.renderZigzag(ctx, x, y, centerX, centerY);
        break;
      case EnemyType.TANK:
        this.renderTank(ctx, x, y, centerX, centerY);
        break;
      case EnemyType.SHOOTER:
        this.renderShooter(ctx, x, y, centerX, centerY);
        break;
    }

    // Draw health bar for damaged enemies
    if (this.health < this.maxHealth) {
      this.drawHealthBar(ctx, x, y - 8);
    }
  }

  private renderBasic(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    centerX: number,
    centerY: number
  ): void {
    let color = this.color;
    if (this.isDamaged) color = '#ffff00';

    ctx.fillStyle = color;
    ctx.beginPath();
    // Simple alien shape - inverted triangle
    ctx.moveTo(centerX, y + this.height);
    ctx.lineTo(x, y);
    ctx.lineTo(x + this.width, y);
    ctx.closePath();
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#000000';
    ctx.fillRect(x + this.width * 0.25, y + this.height * 0.3, 3, 3);
    ctx.fillRect(x + this.width * 0.75, y + this.height * 0.3, 3, 3);
  }

  private renderZigzag(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    centerX: number,
    centerY: number
  ): void {
    let color = this.color;
    if (this.isDamaged) color = '#ffff00';

    ctx.fillStyle = color;
    // Diamond shape
    ctx.beginPath();
    ctx.moveTo(centerX, y);
    ctx.lineTo(x + this.width, centerY);
    ctx.lineTo(centerX, y + this.height);
    ctx.lineTo(x, centerY);
    ctx.closePath();
    ctx.fill();

    // Rotation glow
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.3;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.globalAlpha = 1.0;
  }

  private renderTank(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    centerX: number,
    centerY: number
  ): void {
    let color = this.color;
    if (this.isDamaged) color = '#ffff00';

    ctx.fillStyle = color;
    // Larger square with visible armor
    ctx.fillRect(x, y, this.width, this.height);

    // Armor plates
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.globalAlpha = 0.5;
    for (let i = 1; i < 3; i++) {
      ctx.strokeRect(x + i * 5, y + i * 5, this.width - i * 10, this.height - i * 10);
    }
    ctx.globalAlpha = 1.0;

    // Core
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(centerX - 5, centerY - 5, 10, 10);
  }

  private renderShooter(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    centerX: number,
    centerY: number
  ): void {
    let color = this.color;
    if (this.isDamaged) color = '#ffff00';

    ctx.fillStyle = color;
    // Star shape
    this.drawStar(ctx, centerX, centerY, 5, this.width / 2, this.width / 4);

    // Glowing core
    ctx.fillStyle = 'rgba(255, 0, 255, 0.6)';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  private drawStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    spikes: number,
    outerRadius: number,
    innerRadius: number
  ): void {
    let rot = Math.PI / 2 * 3;
    const step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);

    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
      rot += step;

      ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
      rot += step;
    }

    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
    ctx.fill();
  }

  private drawHealthBar(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const barWidth = this.width;
    const barHeight = 2;

    ctx.fillStyle = '#333333';
    ctx.fillRect(x, y, barWidth, barHeight);

    const healthPercent = this.getHealthPercent();
    const color = healthPercent > 0.5 ? '#00ff88' : '#ff8800';
    ctx.fillStyle = color;
    ctx.fillRect(x, y, barWidth * healthPercent, barHeight);
  }
}

// Boss enemy (special variant)
export class BossEnemy extends Enemy {
  private attackPhase: number = 0;
  private attackTimer: number = 0;
  private attackCooldown: number = 2;

  constructor() {
    super(EnemyType.TANK);
    this.width = GameConfig.BOSS_WIDTH;
    this.height = GameConfig.BOSS_HEIGHT;
    this.maxHealth = GameConfig.BOSS_HEALTH;
    this.health = this.maxHealth;
    this.score = GameConfig.BOSS_SCORE;
    this.color = '#ff00ff';
  }

  setLevel(level: number): void {
    super.setLevel(level);
    this.velocityY = GameConfig.BOSS_SPEED;
  }

  takeDamage(amount: number): boolean {
    const wasDead = this.isDead();
    super.takeDamage(amount);

    if (!wasDead && this.isDead()) {
      eventBus.emit(GameEvents.BOSS_KILLED, {
        x: this.getBounds().centerX,
        y: this.getBounds().centerY,
        score: this.score,
      });
    }

    return this.isDead();
  }

  update(deltaTime: number): void {
    super.update(deltaTime);

    this.attackTimer += deltaTime;
    if (this.attackTimer >= this.attackCooldown) {
      this.attackTimer = 0;
      this.attackPhase = (this.attackPhase + 1) % 3;
      eventBus.emit(GameEvents.BOSS_SPAWNED, {
        phase: this.attackPhase,
        x: this.getBounds().centerX,
      });
    }

    // Boss movement pattern
    this.velocityX = Math.sin(this.patternTimer * 1.5) * 100;
  }

  render(ctx: CanvasRenderingContext2D): void {
    const { x, y, centerX, centerY } = this.getBounds();

    let color = this.color;
    if (this.isDamaged) color = '#ffff88';

    // Draw boss body
    ctx.fillStyle = color;
    ctx.beginPath();
    // Larger star pattern
    this.drawBossStar(ctx, centerX, centerY, 6, this.width / 2, this.width / 3);
    ctx.fill();

    // Draw core (pulses)
    const pulseFactor = 0.5 + 0.5 * Math.sin(this.patternTimer * 4);
    ctx.fillStyle = 'rgba(255, 0, 255, 0.8)';
    ctx.beginPath();
    ctx.arc(centerX, centerY, 15 * pulseFactor, 0, Math.PI * 2);
    ctx.fill();

    // Draw health bar
    this.drawBossHealthBar(ctx, x, y - 15);
  }

  private drawBossStar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    spikes: number,
    outerRadius: number,
    innerRadius: number
  ): void {
    let rot = Math.PI / 2 * 3;
    const step = Math.PI / spikes;

    ctx.moveTo(cx, cy - outerRadius);

    for (let i = 0; i < spikes; i++) {
      ctx.lineTo(cx + Math.cos(rot) * outerRadius, cy + Math.sin(rot) * outerRadius);
      rot += step;

      ctx.lineTo(cx + Math.cos(rot) * innerRadius, cy + Math.sin(rot) * innerRadius);
      rot += step;
    }

    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
  }

  private drawBossHealthBar(ctx: CanvasRenderingContext2D, x: number, y: number): void {
    const barWidth = this.width;
    const barHeight = 4;

    ctx.fillStyle = '#333333';
    ctx.fillRect(x, y, barWidth, barHeight);

    const healthPercent = this.getHealthPercent();
    ctx.fillStyle = healthPercent > 0.5 ? '#ff00ff' : '#ff8800';
    ctx.fillRect(x, y, barWidth * healthPercent, barHeight);

    // Draw boss label
    ctx.fillStyle = '#ff00ff';
    ctx.font = 'bold 14px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('BOSS', x + barWidth / 2, y - 8);
  }
}
