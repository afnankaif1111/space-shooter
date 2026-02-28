/**
 * Renderer.ts - Canvas rendering system with camera integration
 * 
 * Handles all canvas rendering, scaling, and viewport management.
 * Integrates with Camera system for viewport transforms.
 */

import { Camera } from './Camera';
import { GameConfig } from '../config/GameConfig';

export class Renderer {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  camera: Camera;
  private backgroundColor: string = '#0a0e27';
  private scaleX: number = 1;
  private scaleY: number = 1;

  // Off-screen canvas for post-processing
  private offscreenCanvas: HTMLCanvasElement;
  private offscreenCtx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.camera = new Camera(GameConfig.INTERNAL_WIDTH, GameConfig.INTERNAL_HEIGHT);

    // Create offscreen canvas for post-processing
    this.offscreenCanvas = document.createElement('canvas');
    this.offscreenCanvas.width = GameConfig.INTERNAL_WIDTH;
    this.offscreenCanvas.height = GameConfig.INTERNAL_HEIGHT;
    this.offscreenCtx = this.offscreenCanvas.getContext('2d')!;

    this.setupCanvas();
    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());
  }

  private setupCanvas(): void {
    this.canvas.style.display = 'block';
    this.canvas.style.margin = '0 auto';
    this.canvas.style.backgroundColor = this.backgroundColor;
    this.canvas.style.imageRendering = 'pixelated';
  }

  private handleResize(): void {
    const containerWidth = this.canvas.parentElement?.clientWidth || window.innerWidth;
    const containerHeight = this.canvas.parentElement?.clientHeight || window.innerHeight;

    // Calculate scale to fit container while maintaining aspect ratio
    const aspectRatio = GameConfig.INTERNAL_WIDTH / GameConfig.INTERNAL_HEIGHT;
    let width = containerWidth;
    let height = containerHeight;

    if (width / height > aspectRatio) {
      width = height * aspectRatio;
    } else {
      height = width / aspectRatio;
    }

    this.canvas.width = Math.floor(width);
    this.canvas.height = Math.floor(height);

    this.scaleX = this.canvas.width / GameConfig.INTERNAL_WIDTH;
    this.scaleY = this.canvas.height / GameConfig.INTERNAL_HEIGHT;
  }

  /**
   * Get camera instance
   */
  getCamera(): Camera {
    return this.camera;
  }

  /**
   * Get canvas rendering context
   */
  getContext(): CanvasRenderingContext2D {
    return this.ctx;
  }

  /**
   * Get offscreen context for post-processing
   */
  getOffscreenContext(): CanvasRenderingContext2D {
    return this.offscreenCtx;
  }

  /**
   * Clear the canvas
   */
  clear(): void {
    this.ctx.fillStyle = this.backgroundColor;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  /**
   * Clear offscreen canvas
   */
  clearOffscreen(): void {
    this.offscreenCtx.fillStyle = this.backgroundColor;
    this.offscreenCtx.fillRect(0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height);
  }

  /**
   * Begin rendering frame
   * Sets up camera transform for world rendering
   */
  beginFrame(): void {
    this.clearOffscreen();
    this.offscreenCtx.save();

    // Apply camera transform to offscreen canvas
    const { x, y, zoom } = this.camera.getTransform();
    this.offscreenCtx.translate(GameConfig.INTERNAL_WIDTH / 2, GameConfig.INTERNAL_HEIGHT / 2);
    this.offscreenCtx.scale(zoom, zoom);
    this.offscreenCtx.translate(-x - GameConfig.INTERNAL_WIDTH / (2 * zoom), -y - GameConfig.INTERNAL_HEIGHT / (2 * zoom));
  }

  /**
   * End rendering frame and composite to main canvas
   */
  endFrame(): void {
    this.offscreenCtx.restore();
    this.compositeToMain();
  }

  /**
   * Composite offscreen canvas to main canvas with post-processing
   */
  private compositeToMain(): void {
    this.clear();

    // Draw offscreen canvas scaled to main canvas
    this.ctx.drawImage(
      this.offscreenCanvas,
      0,
      0,
      GameConfig.INTERNAL_WIDTH,
      GameConfig.INTERNAL_HEIGHT,
      0,
      0,
      this.canvas.width,
      this.canvas.height
    );

    // Apply post-processing effects to main canvas
    this.applyPostProcessing();
  }

  /**
   * Apply post-processing effects
   */
  private applyPostProcessing(): void {
    // Apply scanline effect
    this.applyScanlines();

    // Optional: Add bloom effect (simplified)
    this.applyBloom();
  }

  /**
   * Apply scanline CRT effect
   */
  private applyScanlines(): void {
    const lineWidth = 1;
    const lineSpacing = 2;
    const opacity = GameConfig.SCANLINE_INTENSITY;

    this.ctx.strokeStyle = `rgba(0, 0, 0, ${opacity})`;
    this.ctx.lineWidth = lineWidth;

    for (let i = 0; i < this.canvas.height; i += lineSpacing) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, i);
      this.ctx.lineTo(this.canvas.width, i);
      this.ctx.stroke();
    }
  }

  /**
   * Apply bloom effect (simplified)
   */
  private applyBloom(): void {
    const bloomIntensity = GameConfig.BLOOM_INTENSITY;
    
    // Create a subtle bloom by applying gaussian blur
    this.ctx.filter = `blur(1px)`;
    this.ctx.globalAlpha = bloomIntensity;
    this.ctx.drawImage(this.canvas, 0, 0);
    this.ctx.globalAlpha = 1.0;
    this.ctx.filter = 'none';
  }

  /**
   * Draw text
   */
  drawText(
    text: string,
    x: number,
    y: number,
    size: number,
    color: string = '#00ff88',
    align: CanvasTextAlign = 'left',
    font: string = 'Arial'
  ): void {
    this.offscreenCtx.fillStyle = color;
    this.offscreenCtx.font = `${size}px ${font}`;
    this.offscreenCtx.textAlign = align;
    this.offscreenCtx.fillText(text, x, y);
  }

  /**
   * Draw rectangle
   */
  drawRect(
    x: number,
    y: number,
    width: number,
    height: number,
    color: string,
    fill: boolean = true,
    lineWidth: number = 1
  ): void {
    if (fill) {
      this.offscreenCtx.fillStyle = color;
      this.offscreenCtx.fillRect(x, y, width, height);
    } else {
      this.offscreenCtx.strokeStyle = color;
      this.offscreenCtx.lineWidth = lineWidth;
      this.offscreenCtx.strokeRect(x, y, width, height);
    }
  }

  /**
   * Draw circle
   */
  drawCircle(
    x: number,
    y: number,
    radius: number,
    color: string,
    fill: boolean = true,
    lineWidth: number = 1
  ): void {
    this.offscreenCtx.fillStyle = color;
    this.offscreenCtx.strokeStyle = color;
    this.offscreenCtx.lineWidth = lineWidth;
    this.offscreenCtx.beginPath();
    this.offscreenCtx.arc(x, y, radius, 0, Math.PI * 2);

    if (fill) {
      this.offscreenCtx.fill();
    } else {
      this.offscreenCtx.stroke();
    }
  }

  /**
   * Draw line
   */
  drawLine(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    lineWidth: number = 1
  ): void {
    this.offscreenCtx.strokeStyle = color;
    this.offscreenCtx.lineWidth = lineWidth;
    this.offscreenCtx.beginPath();
    this.offscreenCtx.moveTo(x1, y1);
    this.offscreenCtx.lineTo(x2, y2);
    this.offscreenCtx.stroke();
  }

  /**
   * Draw image
   */
  drawImage(
    image: HTMLImageElement | HTMLCanvasElement,
    x: number,
    y: number,
    width: number,
    height: number,
    rotation: number = 0
  ): void {
    if (rotation !== 0) {
      this.offscreenCtx.save();
      this.offscreenCtx.translate(x + width / 2, y + height / 2);
      this.offscreenCtx.rotate(rotation);
      this.offscreenCtx.drawImage(image, -width / 2, -height / 2, width, height);
      this.offscreenCtx.restore();
    } else {
      this.offscreenCtx.drawImage(image, x, y, width, height);
    }
  }

  /**
   * Draw UI element (not affected by camera)
   */
  drawUI(callback: (ctx: CanvasRenderingContext2D) => void): void {
    this.ctx.save();
    // Scale to actual canvas resolution
    this.ctx.scale(this.scaleX, this.scaleY);
    callback(this.ctx);
    this.ctx.restore();
  }

  /**
   * Convert screen coordinates to world coordinates
   */
  screenToWorld(screenX: number, screenY: number): { x: number; y: number } {
    const internalX = (screenX / this.canvas.width) * GameConfig.INTERNAL_WIDTH;
    const internalY = (screenY / this.canvas.height) * GameConfig.INTERNAL_HEIGHT;
    return this.camera.screenToWorld(internalX, internalY);
  }

  /**
   * Update camera
   */
  updateCamera(deltaTime: number): void {
    this.camera.update(deltaTime);
  }

  /**
   * Get canvas dimensions
   */
  getCanvasDimensions(): { width: number; height: number } {
    return {
      width: GameConfig.INTERNAL_WIDTH,
      height: GameConfig.INTERNAL_HEIGHT,
    };
  }

  /**
   * Get actual canvas size (scaled)
   */
  getActualCanvasDimensions(): { width: number; height: number } {
    return {
      width: this.canvas.width,
      height: this.canvas.height,
    };
  }
}
