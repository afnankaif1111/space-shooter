/**
 * GameConfig.ts - Centralized game tuning parameters
 * 
 * This module contains all tunable game parameters in one place,
 * enabling professional game balancing without code changes.
 * Supports difficulty scaling per level.
 */

export interface DifficultyConfig {
  enemySpeedMultiplier: number;
  spawnRateMultiplier: number;
  enemyHealthMultiplier: number;
  scoreMultiplier: number;
}

export class GameConfig {
  // Canvas & Viewport
  static readonly INTERNAL_WIDTH = 1280;
  static readonly INTERNAL_HEIGHT = 720;

  // Player Configuration
  static readonly PLAYER_WIDTH = 32;
  static readonly PLAYER_HEIGHT = 32;
  static readonly PLAYER_SPEED = 350; // pixels per second
  static readonly PLAYER_MAX_HEALTH = 100;
  static readonly PLAYER_ACCELERATION = 1200;

  // Shooting
  static readonly BULLET_SPEED = 700; // pixels per second
  static readonly BULLET_WIDTH = 4;
  static readonly BULLET_HEIGHT = 16;
  static readonly FIRE_RATE = 0.15; // seconds between shots
  static readonly FIRE_RATE_POWERUP = 0.08; // with power-up

  // Enemy Configuration
  static readonly ENEMY_WIDTH = 32;
  static readonly ENEMY_HEIGHT = 32;
  static readonly ENEMY_BASE_SPEED = 150; // pixels per second
  static readonly ENEMY_SPAWN_INTERVAL = 1.5; // seconds
  static readonly ENEMY_SPAWN_INTERVAL_MIN = 0.5; // minimum at high difficulty
  static readonly ENEMY_BASE_HEALTH = 20;
  static readonly ENEMY_BASE_SCORE = 100;

  // Boss Configuration
  static readonly BOSS_WIDTH = 64;
  static readonly BOSS_HEIGHT = 64;
  static readonly BOSS_HEALTH = 500;
  static readonly BOSS_SPEED = 100;
  static readonly BOSS_SPAWN_INTERVAL = 5; // every 5 levels
  static readonly BOSS_SCORE = 5000;

  // Difficulty Scaling - applied per level
  static readonly DIFFICULTY_CURVE: DifficultyConfig[] = [
    { enemySpeedMultiplier: 1.0, spawnRateMultiplier: 1.0, enemyHealthMultiplier: 1.0, scoreMultiplier: 1.0 }, // Level 1
    { enemySpeedMultiplier: 1.1, spawnRateMultiplier: 1.1, enemyHealthMultiplier: 1.0, scoreMultiplier: 1.0 },
    { enemySpeedMultiplier: 1.2, spawnRateMultiplier: 1.2, enemyHealthMultiplier: 1.1, scoreMultiplier: 1.0 },
    { enemySpeedMultiplier: 1.3, spawnRateMultiplier: 1.3, enemyHealthMultiplier: 1.2, scoreMultiplier: 1.0 },
    { enemySpeedMultiplier: 1.5, spawnRateMultiplier: 1.4, enemyHealthMultiplier: 1.3, scoreMultiplier: 1.1 }, // Level 5 - Boss
    { enemySpeedMultiplier: 1.6, spawnRateMultiplier: 1.5, enemyHealthMultiplier: 1.4, scoreMultiplier: 1.1 },
    { enemySpeedMultiplier: 1.8, spawnRateMultiplier: 1.6, enemyHealthMultiplier: 1.5, scoreMultiplier: 1.2 },
    { enemySpeedMultiplier: 2.0, spawnRateMultiplier: 1.8, enemyHealthMultiplier: 1.6, scoreMultiplier: 1.3 },
    { enemySpeedMultiplier: 2.2, spawnRateMultiplier: 2.0, enemyHealthMultiplier: 1.8, scoreMultiplier: 1.4 },
    { enemySpeedMultiplier: 2.5, spawnRateMultiplier: 2.2, enemyHealthMultiplier: 2.0, scoreMultiplier: 1.5 }, // Level 10 - Boss
  ];

  // Gameplay Mechanics
  static readonly COMBO_DECAY_RATE = 0.95; // 5% decay per frame at 60fps = 2.5 second half-life
  static readonly COMBO_TIMEOUT = 5; // seconds before combo resets
  static readonly WAVES_PER_LEVEL = 3;

  // Camera & Effects
  static readonly SCREEN_SHAKE_INTENSITY = 8; // pixels
  static readonly SCREEN_SHAKE_DURATION = 0.1; // seconds
  static readonly CAMERA_ZOOM_ON_BOSS_KILL = 1.3; // zoom factor
  static readonly SLOW_MO_DURATION = 0.2; // seconds
  static readonly SLOW_MO_TIMESCALE = 0.3; // 30% normal speed

  // Post-Processing
  static readonly BLOOM_INTENSITY = 0.15;
  static readonly SCANLINE_INTENSITY = 0.2;
  static readonly CHROMATIC_ABERRATION_AMOUNT = 2; // pixels

  // Particle Configuration
  static readonly EXPLOSION_PARTICLE_COUNT = 12;
  static readonly EXPLOSION_PARTICLE_SPEED = 400; // pixels per second
  static readonly EXPLOSION_PARTICLE_LIFETIME = 0.8; // seconds
  static readonly PARTICLE_POOL_SIZE = 1000;

  // Bullet Pool
  static readonly BULLET_POOL_SIZE = 500;

  // Enemy Pool
  static readonly ENEMY_POOL_SIZE = 200;

  // Spatial Hash Grid
  static readonly GRID_CELL_SIZE = 128; // pixels per cell

  // Audio
  static readonly MASTER_VOLUME = 1.0;
  static readonly MUSIC_VOLUME = 0.6;
  static readonly SFX_VOLUME = 0.8;
  static readonly FADE_DURATION = 0.5; // seconds

  // UI
  static readonly HUD_FONT_SIZE = 24;
  static readonly COMBO_FONT_SIZE = 32;
  static readonly SCORE_FONT_SIZE = 28;

  /**
   * Get difficulty multipliers for a given level
   * Clamps to max level if exceeded
   */
  static getDifficultyForLevel(level: number): DifficultyConfig {
    const index = Math.min(level - 1, this.DIFFICULTY_CURVE.length - 1);
    return this.DIFFICULTY_CURVE[Math.max(0, index)];
  }

  /**
   * Get adjusted spawn interval for current level
   */
  static getSpawnInterval(level: number): number {
    const base = this.ENEMY_SPAWN_INTERVAL;
    const multiplier = this.getDifficultyForLevel(level).spawnRateMultiplier;
    return Math.max(this.ENEMY_SPAWN_INTERVAL_MIN, base / multiplier);
  }

  /**
   * Get adjusted enemy speed for current level
   */
  static getEnemySpeed(level: number): number {
    const base = this.ENEMY_BASE_SPEED;
    const multiplier = this.getDifficultyForLevel(level).enemySpeedMultiplier;
    return base * multiplier;
  }

  /**
   * Get adjusted enemy health for current level
   */
  static getEnemyHealth(level: number): number {
    const base = this.ENEMY_BASE_HEALTH;
    const multiplier = this.getDifficultyForLevel(level).enemyHealthMultiplier;
    return Math.ceil(base * multiplier);
  }

  /**
   * Get adjusted score multiplier for current level
   */
  static getScoreMultiplier(level: number): number {
    return this.getDifficultyForLevel(level).scoreMultiplier;
  }

  /**
   * Check if this level has a boss
   */
  static isBossLevel(level: number): boolean {
    return level % this.BOSS_SPAWN_INTERVAL === 0;
  }
}
