/**
 * ObjectPool.ts - Generic object pooling for performance
 * 
 * Pre-allocates and reuses object instances to eliminate garbage collection pauses.
 * First-class optimization for production-grade performance.
 */

export interface Poolable {
  reset(): void;
  isActive(): boolean;
  setActive(active: boolean): void;
}

export class ObjectPool<T extends Poolable> {
  private pool: T[] = [];
  private active: Set<T> = new Set();
  private factory: () => T;
  private name: string;
  private initialSize: number;
  private expandSize: number;

  constructor(
    factory: () => T,
    initialSize: number = 100,
    name: string = 'ObjectPool',
    expandSize: number = 50
  ) {
    this.factory = factory;
    this.initialSize = initialSize;
    this.expandSize = expandSize;
    this.name = name;

    // Pre-allocate objects
    this.expand(initialSize);
  }

  /**
   * Expand the pool by creating new objects
   */
  private expand(count: number): void {
    for (let i = 0; i < count; i++) {
      const obj = this.factory();
      obj.setActive(false);
      this.pool.push(obj);
    }
  }

  /**
   * Get an object from the pool
   */
  acquire(): T {
    let obj: T;

    if (this.pool.length > 0) {
      obj = this.pool.pop()!;
    } else {
      // Expand pool if empty
      this.expand(this.expandSize);
      obj = this.pool.pop()!;
    }

    obj.reset();
    obj.setActive(true);
    this.active.add(obj);

    return obj;
  }

  /**
   * Return an object to the pool
   */
  release(obj: T): void {
    if (!this.active.has(obj)) {
      console.warn(`[${this.name}] Tried to release object not from this pool`);
      return;
    }

    this.active.delete(obj);
    obj.setActive(false);
    this.pool.push(obj);
  }

  /**
   * Release all active objects
   */
  releaseAll(): void {
    const activeArray = Array.from(this.active);
    for (const obj of activeArray) {
      this.release(obj);
    }
  }

  /**
   * Get count of active objects
   */
  getActiveCount(): number {
    return this.active.size;
  }

  /**
   * Get count of available objects in pool
   */
  getAvailableCount(): number {
    return this.pool.length;
  }

  /**
   * Get total pool size
   */
  getTotalSize(): number {
    return this.getActiveCount() + this.getAvailableCount();
  }

  /**
   * Get all active objects
   */
  getActive(): T[] {
    return Array.from(this.active);
  }

  /**
   * Iterate over active objects with callback
   */
  forEachActive(callback: (obj: T) => void): void {
    for (const obj of this.active) {
      callback(obj);
    }
  }

  /**
   * Clear the pool and remove all objects
   */
  clear(): void {
    this.releaseAll();
    this.pool = [];
  }

  /**
   * Get pool statistics for debugging
   */
  getStats(): {
    name: string;
    active: number;
    available: number;
    total: number;
    initialSize: number;
    expandSize: number;
  } {
    return {
      name: this.name,
      active: this.getActiveCount(),
      available: this.getAvailableCount(),
      total: this.getTotalSize(),
      initialSize: this.initialSize,
      expandSize: this.expandSize,
    };
  }
}
