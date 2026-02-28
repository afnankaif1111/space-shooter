import { Entity } from '../entities/Entity';

export class CollisionSystem {
  /**
   * Circle-based collision detection
   * Assumes entities have x, y, and radius properties
   */
  static circleCollide(a: Entity, b: Entity): boolean {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const distSquared = dx * dx + dy * dy;
    const minDistSquared = (a.radius + b.radius) ** 2;
    return distSquared < minDistSquared;
  }

  /**
   * Rectangle-based collision detection
   * AABB (Axis-Aligned Bounding Box)
   */
  static rectangleCollide(
    a: { x: number; y: number; width: number; height: number },
    b: { x: number; y: number; width: number; height: number }
  ): boolean {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  /**
   * Get distance between two entities
   */
  static getDistance(a: any, b: any): number {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Check if entity is within screen bounds
   */
  static isOnScreen(entity: Entity, screenWidth: number, screenHeight: number): boolean {
    return (
      entity.x + entity.radius > 0 &&
      entity.x - entity.radius < screenWidth &&
      entity.y + entity.radius > 0 &&
      entity.y - entity.radius < screenHeight
    );
  }
}
