/**
 * SpatialHash.ts - Grid-based spatial partitioning for collision detection
 * 
 * Reduces collision checks from O(n²) to O(n) by partitioning space into a grid.
 * Shows algorithmic optimization thinking in portfolio.
 */

import { GameConfig } from '../config/GameConfig';

export interface Collidable {
  x: number;
  y: number;
  width: number;
  height: number;
  id: string;
}

export class SpatialHash {
  private cellSize: number;
  private grid: Map<string, Set<Collidable>> = new Map();
  private entityCells: Map<string, Set<string>> = new Map(); // Track which cells each entity is in
  private worldWidth: number;
  private worldHeight: number;

  constructor(
    worldWidth: number,
    worldHeight: number,
    cellSize: number = GameConfig.GRID_CELL_SIZE
  ) {
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;
    this.cellSize = cellSize;
  }

  /**
   * Get grid cell key for world coordinates
   */
  private getCellKey(x: number, y: number): string {
    const cellX = Math.floor(x / this.cellSize);
    const cellY = Math.floor(y / this.cellSize);
    return `${cellX},${cellY}`;
  }

  /**
   * Get all cells that a bounding box overlaps
   */
  private getCellsForBounds(
    x: number,
    y: number,
    width: number,
    height: number
  ): string[] {
    const cells = new Set<string>();

    const minCellX = Math.floor(x / this.cellSize);
    const maxCellX = Math.floor((x + width) / this.cellSize);
    const minCellY = Math.floor(y / this.cellSize);
    const maxCellY = Math.floor((y + height) / this.cellSize);

    for (let cx = minCellX; cx <= maxCellX; cx++) {
      for (let cy = minCellY; cy <= maxCellY; cy++) {
        cells.add(`${cx},${cy}`);
      }
    }

    return Array.from(cells);
  }

  /**
   * Insert entity into spatial hash
   */
  insert(entity: Collidable): void {
    const cells = this.getCellsForBounds(entity.x, entity.y, entity.width, entity.height);

    if (!this.entityCells.has(entity.id)) {
      this.entityCells.set(entity.id, new Set());
    }

    const entityCellSet = this.entityCells.get(entity.id)!;

    for (const cellKey of cells) {
      if (!this.grid.has(cellKey)) {
        this.grid.set(cellKey, new Set());
      }

      this.grid.get(cellKey)!.add(entity);
      entityCellSet.add(cellKey);
    }
  }

  /**
   * Update entity position in spatial hash
   */
  update(entity: Collidable): void {
    this.remove(entity);
    this.insert(entity);
  }

  /**
   * Remove entity from spatial hash
   */
  remove(entity: Collidable): void {
    const cellSet = this.entityCells.get(entity.id);
    if (!cellSet) return;

    for (const cellKey of cellSet) {
      const cell = this.grid.get(cellKey);
      if (cell) {
        cell.delete(entity);
        if (cell.size === 0) {
          this.grid.delete(cellKey);
        }
      }
    }

    this.entityCells.delete(entity.id);
  }

  /**
   * Get nearby entities for a given bounding box
   */
  getNearby(x: number, y: number, width: number, height: number): Collidable[] {
    const cells = this.getCellsForBounds(x, y, width, height);
    const nearby = new Set<Collidable>();

    for (const cellKey of cells) {
      const cell = this.grid.get(cellKey);
      if (cell) {
        for (const entity of cell) {
          nearby.add(entity);
        }
      }
    }

    return Array.from(nearby);
  }

  /**
   * Get nearby entities for a point with radius
   */
  getNearbyPoint(x: number, y: number, radius: number): Collidable[] {
    return this.getNearby(x - radius, y - radius, radius * 2, radius * 2);
  }

  /**
   * Check collision between two rectangles
   */
  static checkCollision(a: Collidable, b: Collidable): boolean {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  /**
   * Check collision between rect and circle
   */
  static checkCollisionCircle(
    rect: Collidable,
    circleX: number,
    circleY: number,
    circleRadius: number
  ): boolean {
    // Find closest point in rectangle to circle center
    const closestX = Math.max(rect.x, Math.min(circleX, rect.x + rect.width));
    const closestY = Math.max(rect.y, Math.min(circleY, rect.y + rect.height));

    // Distance between circle center and closest point
    const distX = circleX - closestX;
    const distY = circleY - closestY;
    const distSq = distX * distX + distY * distY;

    return distSq < circleRadius * circleRadius;
  }

  /**
   * Clear the entire spatial hash
   */
  clear(): void {
    this.grid.clear();
    this.entityCells.clear();
  }

  /**
   * Get statistics for debugging
   */
  getStats(): {
    totalCells: number;
    totalEntities: number;
    avgEntitiesPerCell: number;
    maxEntitiesInCell: number;
  } {
    let totalEntities = 0;
    let maxInCell = 0;

    for (const cell of this.grid.values()) {
      totalEntities += cell.size;
      maxInCell = Math.max(maxInCell, cell.size);
    }

    const avgPerCell = this.grid.size > 0 ? totalEntities / this.grid.size : 0;

    return {
      totalCells: this.grid.size,
      totalEntities: this.entityCells.size,
      avgEntitiesPerCell: avgPerCell,
      maxEntitiesInCell: maxInCell,
    };
  }

  /**
   * Visualize grid for debugging (returns canvas drawing commands)
   */
  debug(
    callback: (cellX: number, cellY: number, size: number, count: number) => void
  ): void {
    for (const [cellKey, entities] of this.grid.entries()) {
      const [cx, cy] = cellKey.split(',').map(Number);
      callback(cx * this.cellSize, cy * this.cellSize, this.cellSize, entities.size);
    }
  }
}
