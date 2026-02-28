export class PostProcessing {
  offscreenCanvas: HTMLCanvasElement;
  offscreenCtx: CanvasRenderingContext2D;

  constructor(width: number, height: number) {
    this.offscreenCanvas = document.createElement('canvas');
    this.offscreenCanvas.width = width;
    this.offscreenCanvas.height = height;
    this.offscreenCtx = this.offscreenCanvas.getContext('2d') as CanvasRenderingContext2D;
  }

  /**
   * Apply bloom effect (glow accumulation)
   */
  applyBloom(sourceCtx: CanvasRenderingContext2D, intensity: number = 0.5): ImageData {
    const imageData = sourceCtx.getImageData(0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];

      // Increase brightness of bright pixels (bloom)
      const brightness = (r + g + b) / 3;
      if (brightness > 128) {
        data[i] = Math.min(255, r + brightness * intensity);
        data[i + 1] = Math.min(255, g + brightness * intensity);
        data[i + 2] = Math.min(255, b + brightness * intensity);
      }
    }

    return imageData;
  }

  /**
   * Apply scanline effect (CRT aesthetic)
   */
  applyScanlines(sourceCtx: CanvasRenderingContext2D, lineSpacing: number = 2, intensity: number = 0.3): void {
    const width = this.offscreenCanvas.width;
    const height = this.offscreenCanvas.height;

    sourceCtx.fillStyle = `rgba(0, 0, 0, ${intensity})`;
    for (let y = 0; y < height; y += lineSpacing) {
      sourceCtx.fillRect(0, y, width, 1);
    }
  }

  /**
   * Apply chromatic aberration
   */
  applyChromatic(sourceCtx: CanvasRenderingContext2D, offsetAmount: number = 2): void {
    const imageData = sourceCtx.getImageData(0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height);
    const data = imageData.data;

    const width = this.offscreenCanvas.width;
    const height = this.offscreenCanvas.height;

    // Sample and shift channels
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;

        // Red channel shift right
        const rIdx = (y * width + Math.min(x + offsetAmount, width - 1)) * 4;
        // Blue channel shift left
        const bIdx = (y * width + Math.max(x - offsetAmount, 0)) * 4;

        const origR = data[idx];
        const origG = data[idx + 1];
        const origB = data[idx + 2];

        data[idx] = data[rIdx] * 0.7 + origR * 0.3;
        data[idx + 2] = data[bIdx] * 0.7 + origB * 0.3;
      }
    }

    sourceCtx.putImageData(imageData, 0, 0);
  }

  /**
   * Apply vignette effect (darkened edges)
   */
  applyVignette(sourceCtx: CanvasRenderingContext2D, intensity: number = 0.5): void {
    const width = this.offscreenCanvas.width;
    const height = this.offscreenCanvas.height;

    const gradient = sourceCtx.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height));
    gradient.addColorStop(0, `rgba(0, 0, 0, 0)`);
    gradient.addColorStop(1, `rgba(0, 0, 0, ${intensity})`);

    sourceCtx.fillStyle = gradient;
    sourceCtx.fillRect(0, 0, width, height);
  }

  /**
   * Render to offscreen canvas and apply effects
   */
  renderWithEffects(
    mainCtx: CanvasRenderingContext2D,
    renderCallback: (ctx: CanvasRenderingContext2D) => void,
    effects: {
      bloom?: boolean;
      scanlines?: boolean;
      chromatic?: boolean;
      vignette?: boolean;
    } = {}
  ): void {
    // Clear offscreen canvas
    this.offscreenCtx.clearRect(0, 0, this.offscreenCanvas.width, this.offscreenCanvas.height);

    // Render to offscreen canvas
    renderCallback(this.offscreenCtx);

    // Apply effects
    if (effects.chromatic) {
      this.applyChromatic(this.offscreenCtx, 2);
    }

    if (effects.bloom) {
      const bloomData = this.applyBloom(this.offscreenCtx, 0.5);
      this.offscreenCtx.putImageData(bloomData, 0, 0);
    }

    if (effects.scanlines) {
      this.applyScanlines(this.offscreenCtx, 2, 0.3);
    }

    if (effects.vignette) {
      this.applyVignette(this.offscreenCtx, 0.3);
    }

    // Copy to main canvas
    mainCtx.drawImage(this.offscreenCanvas, 0, 0);
  }

  /**
   * Resize offscreen canvas
   */
  resize(width: number, height: number): void {
    this.offscreenCanvas.width = width;
    this.offscreenCanvas.height = height;
  }
}
