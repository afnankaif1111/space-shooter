import { GameState } from '../core/StateMachine';
import { Game } from '../core/Game';
import { EventBus, GameEvents, type GameEvent } from '../core/EventBus';
import { Player } from '../entities/Player';
import { Enemy, EnemyType, BossEnemy } from '../entities/Enemy';
import { Bullet } from '../entities/Bullet';
import { PowerUp, PowerUpType } from '../entities/PowerUp';
import { Explosion } from '../entities/Explosion';
import { GameConfig } from '../config/GameConfig';
import { ObjectPool } from '../utils/ObjectPool';
import { SpatialHash } from '../systems/SpatialHash';

export class PlayingState implements GameState {
  name: string = 'playing';
  game: Game;
  eventBus: EventBus;

  // Entities
  player!: Player;
  enemies: Enemy[] = [];
  bullets: Bullet[] = [];
  powerUps: PowerUp[] = [];
  explosions: Explosion[] = [];

  // Pools
  bulletPool!: ObjectPool<Bullet>;
  explosionPool!: ObjectPool<Explosion>;

  // Systems
  spatialHash!: SpatialHash;

  // Game state
  level: number = 1;
  score: number = 0;
  combo: number = 0;
  comboDecay: number = 0;
  isPaused: boolean = false;
  spawnTimer: number = 0;
  waveCount: number = 0;
  bossActive: boolean = false;

  private unsubscribers: Array<() => void> = [];

  constructor(game: Game, eventBus: EventBus) {
    this.game = game;
    this.eventBus = eventBus;
  }

  onEnter(): void {
    this.bulletPool = new ObjectPool(() => new Bullet(), 200, 'bullet-pool');
    this.explosionPool = new ObjectPool(() => new Explosion(), 50, 'explosion-pool');
    this.spatialHash = new SpatialHash(GameConfig.INTERNAL_WIDTH, GameConfig.INTERNAL_HEIGHT, 128);

    this.player = new Player();
    this.player.reset();

    this.level = 1;
    this.score = 0;
    this.combo = 0;
    this.comboDecay = 0;
    this.spawnTimer = 0;
    this.waveCount = 0;
    this.bossActive = false;
    this.isPaused = false;
    this.enemies = [];
    this.bullets = [];
    this.powerUps = [];
    this.explosions = [];

    // Player emits BULLET_FIRED with {x, y}; convert it into pooled bullets.
    this.unsubscribers.push(
      this.eventBus.on(GameEvents.BULLET_FIRED, (event: GameEvent) => {
        const x = event.data?.x;
        const y = event.data?.y;
        if (typeof x !== 'number' || typeof y !== 'number') return;

        const bullet = this.bulletPool.acquire();
        bullet.initFromPlayer(x, y);
        this.bullets.push(bullet);
      })
    );

    this.eventBus.emit('state:changed', { newState: 'playing' });
    this.eventBus.emit('gameplay:started', { level: this.level });
    this.eventBus.emit('player:health:changed', { health: this.getHudHealth() });
  }

  update(deltaTime: number): void {
    if (this.isPaused) return;

    const movement = this.game.input.getMovementDirection();
    this.player.setMovement(movement.x, movement.y);
    if (this.game.input.isShooting()) {
      this.player.shoot();
    }
    this.player.update(deltaTime);

    this.spawnTimer -= deltaTime;
    if (this.spawnTimer <= 0) {
      this.spawnWave();
      this.spawnTimer = GameConfig.getSpawnInterval(this.level);
    }

    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(deltaTime);
      if (enemy.y > GameConfig.INTERNAL_HEIGHT + 50) {
        this.enemies.splice(i, 1);
      }
    }

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      bullet.update(deltaTime);
      if (
        bullet.x < -10 ||
        bullet.x > GameConfig.INTERNAL_WIDTH + 10 ||
        bullet.y < -10 ||
        bullet.y > GameConfig.INTERNAL_HEIGHT + 10
      ) {
        this.bulletPool.release(bullet);
        this.bullets.splice(i, 1);
      }
    }

    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const powerUp = this.powerUps[i];
      powerUp.update(deltaTime);
      if (!powerUp.isActive() || powerUp.y > GameConfig.INTERNAL_HEIGHT) {
        this.powerUps.splice(i, 1);
      }
    }

    for (let i = this.explosions.length - 1; i >= 0; i--) {
      const explosion = this.explosions[i];
      explosion.update(deltaTime);
      if (!explosion.isActive) {
        this.explosionPool.release(explosion);
        this.explosions.splice(i, 1);
      }
    }

    if (this.combo > 0) {
      this.comboDecay -= deltaTime;
      if (this.comboDecay <= 0) {
        this.combo = 0;
        this.comboDecay = 0;
        this.eventBus.emit('score:updated', { score: this.score, combo: this.combo });
      }
    }

    this.checkCollisions();

    if (this.enemies.length === 0 && this.waveCount >= this.level * GameConfig.WAVES_PER_LEVEL) {
      this.nextLevel();
    }

    if (this.player.isDead()) {
      this.gameOver();
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    this.player.render(ctx);
    for (const enemy of this.enemies) enemy.render(ctx);
    for (const bullet of this.bullets) bullet.render(ctx);
    for (const powerUp of this.powerUps) powerUp.render(ctx);
    for (const explosion of this.explosions) explosion.render(ctx);
  }

  private spawnWave(): void {
    const enemyCount = Math.floor(2 + this.level * 0.5);

    for (let i = 0; i < enemyCount; i++) {
      const typeRoll = Math.floor(Math.random() * 4);
      const x = Math.random() * (GameConfig.INTERNAL_WIDTH - 64) + 32;
      let type = EnemyType.BASIC;
      if (typeRoll === 1) type = EnemyType.ZIGZAG;
      if (typeRoll === 2) type = EnemyType.TANK;
      if (typeRoll === 3) type = EnemyType.SHOOTER;

      const enemy = new Enemy(type);
      enemy.x = x;
      enemy.y = -32;
      enemy.setLevel(this.level);
      this.enemies.push(enemy);
    }

    if (GameConfig.isBossLevel(this.level) && !this.bossActive) {
      const boss = new BossEnemy();
      boss.x = GameConfig.INTERNAL_WIDTH / 2 - boss.width / 2;
      boss.y = -64;
      boss.setLevel(this.level);
      this.enemies.push(boss);
      this.bossActive = true;
    }

    this.waveCount++;
  }

  private checkCollisions(): void {
    for (const enemy of this.enemies) {
      if (this.player.checkCollision(enemy)) {
        this.player.takeDamage(1);
        this.eventBus.emit('player:health:changed', { health: this.getHudHealth() });
        this.game.camera.shake(GameConfig.SCREEN_SHAKE_INTENSITY, GameConfig.SCREEN_SHAKE_DURATION);
        break;
      }
    }

    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];

      for (let j = this.enemies.length - 1; j >= 0; j--) {
        const enemy = this.enemies[j];

        if (!bullet.checkCollision(enemy)) continue;

        const enemyDied = enemy.takeDamage(bullet.getDamage());
        this.bulletPool.release(bullet);
        this.bullets.splice(i, 1);

        if (enemyDied) {
          this.enemies.splice(j, 1);
          this.handleEnemyDeath(enemy);
        }
        break;
      }
    }

    for (let i = this.powerUps.length - 1; i >= 0; i--) {
      const powerUp = this.powerUps[i];
      if (!this.player.checkCollision(powerUp)) continue;

      this.applyPowerUp(powerUp.getType());
      this.powerUps.splice(i, 1);
    }
  }

  private handleEnemyDeath(enemy: Enemy): void {
    const explosion = this.explosionPool.acquire();
    explosion.spawn(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, 16, '#ff6600');
    this.explosions.push(explosion);

    const baseScore = enemy instanceof BossEnemy ? GameConfig.BOSS_SCORE : enemy.score;
    const scoreGain = Math.floor(baseScore * Math.max(1, this.combo || 1) * GameConfig.getScoreMultiplier(this.level));
    this.score += scoreGain;

    this.combo++;
    this.comboDecay = GameConfig.COMBO_TIMEOUT;

    if (Math.random() < 0.15) {
      const types = [PowerUpType.RAPID_FIRE, PowerUpType.SHIELD, PowerUpType.DOUBLE_LASER];
      const type = types[Math.floor(Math.random() * types.length)];
      const powerUp = new PowerUp(type);
      powerUp.initAt(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, type);
      this.powerUps.push(powerUp);
    }

    if (enemy instanceof BossEnemy) {
      this.game.camera.setZoom(GameConfig.CAMERA_ZOOM_ON_BOSS_KILL, 10);
      this.game.slowMotion(GameConfig.SLOW_MO_DURATION);
      this.bossActive = false;
      setTimeout(() => this.game.camera.setZoom(1.0, 8), 200);
    }

    this.eventBus.emit('score:updated', { score: this.score, combo: this.combo });
  }

  private applyPowerUp(type: PowerUpType): void {
    if (type === PowerUpType.RAPID_FIRE) this.player.applyRapidFire(5);
    if (type === PowerUpType.SHIELD) this.player.applyShield(8);
    if (type === PowerUpType.DOUBLE_LASER) this.player.applyDoubleLaser(5);
  }

  private nextLevel(): void {
    this.level++;
    this.combo = 0;
    this.waveCount = 0;
    this.eventBus.emit('level:changed', { level: this.level });
    this.eventBus.emit('score:updated', { score: this.score, combo: this.combo });
  }

  private gameOver(): void {
    this.eventBus.emit('gameplay:ended', { score: this.score, level: this.level });
    this.eventBus.emit('state:changed', { newState: 'gameOver' });
    this.game.stateMachine.setState('gameOver');
  }

  private getHudHealth(): number {
    const chunk = this.player.getMaxHealth() / 3;
    return Math.max(0, Math.ceil(this.player.getHealth() / chunk));
  }

  onExit(): void {
    for (const unsubscribe of this.unsubscribers) unsubscribe();
    this.unsubscribers = [];
  }
}
