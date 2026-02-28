/**
 * Loop.ts - Game loop with delta-time based updates
 * 
 * Manages frame timing, updates, and rendering.
 * Frame-rate independent via delta-time.
 */

export interface GameLoopCallback {
  update(deltaTime: number): void;
  render(): void;
}

export class GameLoop {
  private isRunning: boolean = false;
  private lastFrameTime: number = 0;
  private deltaTime: number = 0;
  private frameCount: number = 0;
  private fps: number = 0;
  private fpsUpdateTime: number = 0;
  private fpsCount: number = 0;
  private targetFPS: number = 60;
  private timeScale: number = 1.0;

  private callbacks: GameLoopCallback[] = [];
  private animationFrameId: number | null = null;

  constructor(targetFPS: number = 60) {
    this.targetFPS = targetFPS;
  }

  /**
   * Register a game loop callback
   */
  addCallback(callback: GameLoopCallback): void {
    this.callbacks.push(callback);
  }

  /**
   * Remove a game loop callback
   */
  removeCallback(callback: GameLoopCallback): void {
    const index = this.callbacks.indexOf(callback);
    if (index > -1) {
      this.callbacks.splice(index, 1);
    }
  }

  /**
   * Start the game loop
   */
  start(): void {
    if (this.isRunning) return;

    this.isRunning = true;
    this.lastFrameTime = performance.now();
    this.frameCount = 0;
    this.fpsCount = 0;
    this.fpsUpdateTime = 0;

    this.tick();
  }

  /**
   * Stop the game loop
   */
  stop(): void {
    this.isRunning = false;
    if (this.animationFrameId !== null) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  /**
   * Main loop tick
   */
  private tick(): void {
    if (!this.isRunning) return;

    const now = performance.now();
    let deltaTime = (now - this.lastFrameTime) / 1000; // Convert to seconds
    this.lastFrameTime = now;

    // Clamp delta time to prevent huge jumps
    deltaTime = Math.min(deltaTime, 0.033); // Max ~30ms per frame

    // Apply time scale
    const scaledDeltaTime = deltaTime * this.timeScale;

    // Update FPS counter
    this.updateFPS(deltaTime);

    // Update all callbacks
    for (const callback of this.callbacks) {
      callback.update(scaledDeltaTime);
    }

    // Render all callbacks
    for (const callback of this.callbacks) {
      callback.render();
    }

    this.frameCount++;
    this.animationFrameId = requestAnimationFrame(() => this.tick());
  }

  /**
   * Update FPS counter
   */
  private updateFPS(deltaTime: number): void {
    this.fpsCount++;
    this.fpsUpdateTime += deltaTime;

    if (this.fpsUpdateTime >= 1.0) {
      this.fps = this.fpsCount;
      this.fpsCount = 0;
      this.fpsUpdateTime = 0;
    }
  }

  /**
   * Get current FPS
   */
  getFPS(): number {
    return this.fps;
  }

  /**
   * Get current delta time (in seconds)
   */
  getDeltaTime(): number {
    return this.deltaTime;
  }

  /**
   * Get frame count
   */
  getFrameCount(): number {
    return this.frameCount;
  }

  /**
   * Set time scale (for slow-motion effects)
   */
  setTimeScale(scale: number): void {
    this.timeScale = Math.max(0, scale);
  }

  /**
   * Get time scale
   */
  getTimeScale(): number {
    return this.timeScale;
  }

  /**
   * Check if loop is running
   */
  isActive(): boolean {
    return this.isRunning;
  }
}
