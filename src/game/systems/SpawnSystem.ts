import { GameConfig } from '../config/GameConfig';
import { Enemy, EnemyType, BossEnemy } from '../entities/Enemy';

export interface SpawnConfig {
  level: number;
  waveIndex: number;
  isBossWave: boolean;
}

export class SpawnSystem {
  /**
   * Calculate enemy count for a wave based on level
   */
  static getEnemyCountForWave(level: number): number {
    return Math.floor(2 + level * 0.5);
  }

  /**
   * Spawn a random wave of enemies with difficulty scaling
   */
  static spawnWave(config: SpawnConfig): Enemy[] {
    const enemies: Enemy[] = [];
    const count = this.getEnemyCountForWave(config.level);
    const difficulty = GameConfig.getDifficultyForLevel(config.level);

    for (let i = 0; i < count; i++) {
      const x = Math.random() * (GameConfig.INTERNAL_WIDTH - 64) + 32;
      const enemy = this.spawnRandomEnemy(x, -32, difficulty.enemySpeedMultiplier);
      enemy.setLevel(config.level);
      enemies.push(enemy);
    }

    return enemies;
  }

  /**
   * Spawn a random enemy type
   */
  static spawnRandomEnemy(x: number, y: number, difficultyMultiplier: number = 1.0): Enemy {
    const types = [EnemyType.BASIC, EnemyType.ZIGZAG, EnemyType.TANK, EnemyType.SHOOTER];
    const type = types[Math.floor(Math.random() * types.length)];
    const enemy = new Enemy(type);
    enemy.x = x;
    enemy.y = y;
    return enemy;
  }

  /**
   * Spawn a boss enemy
   */
  static spawnBoss(level: number): BossEnemy {
    const boss = new BossEnemy();
    boss.x = GameConfig.INTERNAL_WIDTH / 2 - boss.width / 2;
    boss.y = -64;
    boss.setLevel(level);
    return boss;
  }

  /**
   * Check if wave should spawn boss
   */
  static shouldSpawnBoss(level: number): boolean {
    return level > 1 && level % 5 === 0;
  }

  /**
   * Calculate score for enemy kill
   */
  static getScoreForKill(enemyType: string, comboMultiplier: number = 1.0): number {
    const baseScores: { [key: string]: number } = {
      basic: 100,
      zigzag: 125,
      tank: 200,
      shooter: 150,
      boss: 500,
    };

    const baseScore = baseScores[enemyType] || 100;
    return Math.floor(baseScore * Math.max(1, comboMultiplier));
  }

  /**
   * Get power-up spawn chance (0-1)
   */
  static getPowerUpSpawnChance(enemyType: string): number {
    const chances: { [key: string]: number } = {
      basic: 0.1,
      zigzag: 0.12,
      tank: 0.2,
      shooter: 0.15,
      boss: 0.5,
    };

    return chances[enemyType] || 0.1;
  }
}
