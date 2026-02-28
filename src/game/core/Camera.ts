/**
 * Camera.ts - Camera system with shake, zoom, and offset
 * 
 * Decouples viewport from world coordinates.
 * Handles camera effects like shake, zoom, and smooth follow.
 */

export interface CameraTransform {
  x: number;
  y: number;
  zoom: number;
  rotation: number;
}

export class Camera {
  private x: number = 0;
  private y: number = 0;
  private zoom: number = 1.0;
  private rotation: number = 0;

  // Shake effect
  private shakeIntensity: number = 0;
  private shakeDuration: number = 0;
  private shakeTimer: number = 0;
  private shakeX: number = 0;
  private shakeY: number = 0;

  // Zoom animation
  private targetZoom: number = 1.0;
  private zoomSpeed: number = 0;

  // Viewport dimensions
  private viewportWidth: number;
  private viewportHeight: number;

  constructor(viewportWidth: number, viewportHeight: number) {
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
  }

  /**
   * Update camera state
   */
  update(deltaTime: number): void {
    // Update shake
    if (this.shakeTimer > 0) {
      this.shakeTimer -= deltaTime;

      if (this.shakeTimer <= 0) {
        this.shakeX = 0;
        this.shakeY = 0;
      } else {
        // Random shake offset
        const progress = 1 - (this.shakeTimer / this.shakeDuration);
        const intensity = this.shakeIntensity * (1 - progress * progress); // Ease out
        this.shakeX = (Math.random() - 0.5) * intensity * 2;
        this.shakeY = (Math.random() - 0.5) * intensity * 2;
      }
    }

    // Update zoom animation
    if (Math.abs(this.zoom - this.targetZoom) > 0.01) {
      const direction = this.targetZoom > this.zoom ? 1 : -1;
      this.zoom += direction * this.zoomSpeed * deltaTime;

      // Clamp to target
      if (direction > 0) {
        this.zoom = Math.min(this.zoom, this.targetZoom);
      } else {
        this.zoom = Math.max(this.zoom, this.targetZoom);
      }
    }
  }

  /**
   * Start screen shake effect
   */
  shake(intensity: number, duration: number): void {
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
    this.shakeTimer = duration;
  }

  /**
   * Set camera position
   */
  setPosition(x: number, y: number): void {
    this.x = x;
    this.y = y;
  }

  /**
   * Get camera position
   */
  getPosition(): { x: number; y: number } {
    return { x: this.x + this.shakeX, y: this.y + this.shakeY };
  }

  /**
   * Set zoom with animation
   */
  setZoom(zoom: number, speed: number = 5.0): void {
    this.targetZoom = zoom;
    this.zoomSpeed = speed;
  }

  /**
   * Get current zoom
   */
  getZoom(): number {
    return this.zoom;
  }

  /**
   * Set rotation
   */
  setRotation(rotation: number): void {
    this.rotation = rotation;
  }

  /**
   * Get current rotation
   */
  getRotation(): number {
    return this.rotation;
  }

  /**
   * Get camera transform
   */
  getTransform(): CameraTransform {
    return {
      x: this.x + this.shakeX,
      y: this.y + this.shakeY,
      zoom: this.zoom,
      rotation: this.rotation,
    };
  }

  /**
   * Apply camera transform to canvas context
   * Call this before rendering world content
   */
  applyTransform(ctx: CanvasRenderingContext2D): void {
    const { x, y, zoom, rotation } = this.getTransform();

    ctx.save();
    ctx.translate(this.viewportWidth / 2, this.viewportHeight / 2);
    ctx.scale(zoom, zoom);
    ctx.rotate(rotation);
    ctx.translate(-x - this.viewportWidth / (2 * zoom), -y - this.viewportHeight / (2 * zoom));
  }

  /**
   * Restore camera transform
   * Call this after rendering world content
   */
  restoreTransform(ctx: CanvasRenderingContext2D): void {
    ctx.restore();
  }

  /**
   * Convert screen coordinates to world coordinates
   */
  screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
    const { x, y, zoom } = this.getTransform();
    const worldX = x + (screenX - this.viewportWidth / 2) / zoom;
    const worldY = y + (screenY - this.viewportHeight / 2) / zoom;
    return { x: worldX, y: worldY };
  }

  /**
   * Convert world coordinates to screen coordinates
   */
  worldToScreen(worldX: number, worldY: number): { x: number; y: number } {
    const { x, y, zoom } = this.getTransform();
    const screenX = this.viewportWidth / 2 + (worldX - x) * zoom;
    const screenY = this.viewportHeight / 2 + (worldY - y) * zoom;
    return { x: screenX, y: screenY };
  }

  /**
   * Get visible bounds in world space
   */
  getVisibleBounds(): {
    left: number;
    right: number;
    top: number;
    bottom: number;
  } {
    const { x, y } = this.getTransform();
    const { zoom } = this;
    const w = this.viewportWidth / zoom;
    const h = this.viewportHeight / zoom;

    return {
      left: x - w / 2,
      right: x + w / 2,
      top: y - h / 2,
      bottom: y + h / 2,
    };
  }

  /**
   * Check if point is visible
   */
  isPointVisible(x: number, y: number, padding: number = 100): boolean {
    const bounds = this.getVisibleBounds();
    return (
      x >= bounds.left - padding &&
      x <= bounds.right + padding &&
      y >= bounds.top - padding &&
      y <= bounds.bottom + padding
    );
  }

  /**
   * Check if rect is visible
   */
  isRectVisible(x: number, y: number, width: number, height: number): boolean {
    const bounds = this.getVisibleBounds();
    return (
      x + width >= bounds.left &&
      x <= bounds.right &&
      y + height >= bounds.top &&
      y <= bounds.bottom
    );
  }

  /**
   * Reset camera to default state
   */
  reset(): void {
    this.x = 0;
    this.y = 0;
    this.zoom = 1.0;
    this.rotation = 0;
    this.shakeTimer = 0;
    this.shakeX = 0;
    this.shakeY = 0;
    this.targetZoom = 1.0;
  }
}
