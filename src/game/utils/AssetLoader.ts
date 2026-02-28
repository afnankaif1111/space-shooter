/**
 * AssetLoader.ts - Sprite and audio asset loading and caching
 * 
 * Handles asynchronous loading and caching of game assets.
 * Prevents duplicate loading and provides error handling.
 */

export interface AssetMap {
  sprites: Map<string, HTMLImageElement>;
  audio: Map<string, HTMLAudioElement>;
}

export class AssetLoader {
  private sprites: Map<string, HTMLImageElement> = new Map();
  private audio: Map<string, HTMLAudioElement> = new Map();
  private loadingPromises: Map<string, Promise<any>> = new Map();

  /**
   * Load a sprite image asynchronously
   */
  async loadSprite(name: string, path: string): Promise<HTMLImageElement> {
    // Return cached sprite if available
    if (this.sprites.has(name)) {
      return this.sprites.get(name)!;
    }

    // Return existing loading promise if in progress
    const key = `sprite:${name}`;
    if (this.loadingPromises.has(key)) {
      return this.loadingPromises.get(key)!;
    }

    // Create new loading promise
    const promise = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';

      img.onload = () => {
        this.sprites.set(name, img);
        resolve(img);
      };

      img.onerror = () => {
        reject(new Error(`Failed to load sprite: ${name} from ${path}`));
      };

      img.src = path;
    });

    this.loadingPromises.set(key, promise);

    try {
      const result = await promise;
      this.loadingPromises.delete(key);
      return result;
    } catch (error) {
      this.loadingPromises.delete(key);
      throw error;
    }
  }

  /**
   * Load multiple sprites
   */
  async loadSprites(sprites: Record<string, string>): Promise<void> {
    const promises = Object.entries(sprites).map(([name, path]) =>
      this.loadSprite(name, path)
    );
    await Promise.all(promises);
  }

  /**
   * Load audio file asynchronously
   */
  async loadAudio(name: string, path: string): Promise<HTMLAudioElement> {
    // Return cached audio if available
    if (this.audio.has(name)) {
      return this.audio.get(name)!;
    }

    // Return existing loading promise if in progress
    const key = `audio:${name}`;
    if (this.loadingPromises.has(key)) {
      return this.loadingPromises.get(key)!;
    }

    // Create new loading promise
    const promise = new Promise<HTMLAudioElement>((resolve, reject) => {
      const audio = new Audio();
      audio.crossOrigin = 'anonymous';

      audio.oncanplaythrough = () => {
        this.audio.set(name, audio);
        resolve(audio);
      };

      audio.onerror = () => {
        reject(new Error(`Failed to load audio: ${name} from ${path}`));
      };

      audio.src = path;
    });

    this.loadingPromises.set(key, promise);

    try {
      const result = await promise;
      this.loadingPromises.delete(key);
      return result;
    } catch (error) {
      this.loadingPromises.delete(key);
      throw error;
    }
  }

  /**
   * Load multiple audio files
   */
  async loadAudioFiles(audio: Record<string, string>): Promise<void> {
    const promises = Object.entries(audio).map(([name, path]) =>
      this.loadAudio(name, path)
    );
    await Promise.all(promises);
  }

  /**
   * Get cached sprite
   */
  getSprite(name: string): HTMLImageElement | null {
    return this.sprites.get(name) ?? null;
  }

  /**
   * Get all cached sprites
   */
  getAllSprites(): Record<string, HTMLImageElement> {
    const result: Record<string, HTMLImageElement> = {};
    for (const [name, img] of this.sprites.entries()) {
      result[name] = img;
    }
    return result;
  }

  /**
   * Get cached audio
   */
  getAudio(name: string): HTMLAudioElement | null {
    return this.audio.get(name) ?? null;
  }

  /**
   * Get all cached audio files
   */
  getAllAudio(): Record<string, HTMLAudioElement> {
    const result: Record<string, HTMLAudioElement> = {};
    for (const [name, audio] of this.audio.entries()) {
      result[name] = audio;
    }
    return result;
  }

  /**
   * Clear a specific sprite from cache
   */
  clearSprite(name: string): void {
    this.sprites.delete(name);
  }

  /**
   * Clear a specific audio from cache
   */
  clearAudio(name: string): void {
    this.audio.delete(name);
  }

  /**
   * Clear all assets
   */
  clear(): void {
    this.sprites.clear();
    this.audio.clear();
    this.loadingPromises.clear();
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    spriteCount: number;
    audioCount: number;
    totalAssets: number;
    loadingCount: number;
  } {
    return {
      spriteCount: this.sprites.size,
      audioCount: this.audio.size,
      totalAssets: this.sprites.size + this.audio.size,
      loadingCount: this.loadingPromises.size,
    };
  }
}

// Global asset loader instance
export const assetLoader = new AssetLoader();
