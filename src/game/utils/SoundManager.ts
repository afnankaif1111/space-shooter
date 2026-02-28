/**
 * SoundManager.ts - Audio management with Web Audio API
 * 
 * Handles sound effect pooling, music playback, and volume mixing.
 * Production-grade audio system with fade transitions.
 */

import { GameConfig } from '../config/GameConfig';
import { ObjectPool, Poolable } from './ObjectPool';

export interface AudioSource extends Poolable {
  element: HTMLAudioElement;
  isActive(): boolean;
  setActive(active: boolean): void;
  reset(): void;
  play(): void;
  stop(): void;
}

class AudioSourceImpl implements AudioSource {
  element: HTMLAudioElement;
  private _isActive: boolean = false;

  constructor(element: HTMLAudioElement) {
    this.element = element.cloneNode(true) as HTMLAudioElement;
  }

  isActive(): boolean {
    return this._isActive;
  }

  setActive(active: boolean): void {
    this._isActive = active;
  }

  reset(): void {
    this.element.currentTime = 0;
    this.element.volume = 1.0;
  }

  play(): void {
    this.element.play().catch(() => {
      // Audio autoplay might be blocked by browser
    });
  }

  stop(): void {
    this.element.pause();
    this.element.currentTime = 0;
  }
}

export class SoundManager {
  private sfxPool: ObjectPool<AudioSource>;
  private musicElement: HTMLAudioElement | null = null;
  private masterVolume: number = GameConfig.MASTER_VOLUME;
  private musicVolume: number = GameConfig.MUSIC_VOLUME;
  private sfxVolume: number = GameConfig.SFX_VOLUME;
  private soundMap: Map<string, HTMLAudioElement> = new Map();
  private musicFadeTimeout: number | null = null;

  constructor() {
    // Create sound effect pool
    this.sfxPool = new ObjectPool(
      () => new AudioSourceImpl(new Audio()),
      50,
      'SoundPool',
      25
    );

    // Resume audio context on user interaction (required by browsers)
    this.setupAudioContextResume();
  }

  /**
   * Setup audio context resume on user interaction
   */
  private setupAudioContextResume(): void {
    const resumeAudio = () => {
      // This helps with browser autoplay restrictions
      const audio = new Audio();
      audio.play().catch(() => {
        // Ignored - just for context resume
      });
      window.removeEventListener('click', resumeAudio);
      window.removeEventListener('touchend', resumeAudio);
    };

    window.addEventListener('click', resumeAudio);
    window.addEventListener('touchend', resumeAudio);
  }

  /**
   * Register a sound effect
   */
  registerSound(name: string, audioElement: HTMLAudioElement): void {
    this.soundMap.set(name, audioElement);
  }

  /**
   * Play a sound effect
   */
  playSound(name: string, volume: number = 1.0): void {
    const audio = this.soundMap.get(name);
    if (!audio) {
      console.warn(`[SoundManager] Sound not found: ${name}`);
      return;
    }

    const source = this.sfxPool.acquire();
    source.element.src = audio.src;
    source.element.volume = volume * this.sfxVolume * this.masterVolume;

    source.play();

    // Auto-release after sound ends
    const onEnded = () => {
      source.element.removeEventListener('ended', onEnded);
      this.sfxPool.release(source);
    };

    source.element.addEventListener('ended', onEnded);
  }

  /**
   * Play background music
   */
  playMusic(audioElement: HTMLAudioElement, fadeIn: boolean = true): void {
    // Stop and fade out current music
    if (this.musicElement && this.musicElement !== audioElement) {
      this.stopMusic(true);
    }

    this.musicElement = audioElement;
    this.musicElement.loop = true;
    this.musicElement.volume = fadeIn ? 0 : this.musicVolume * this.masterVolume;

    this.musicElement.play().catch(() => {
      // Autoplay might be blocked
    });

    if (fadeIn) {
      this.fadeInMusic(GameConfig.FADE_DURATION);
    }
  }

  /**
   * Stop background music
   */
  stopMusic(fadeOut: boolean = false): void {
    if (!this.musicElement) return;

    if (fadeOut) {
      this.fadeOutMusic(GameConfig.FADE_DURATION);
    } else {
      this.musicElement.stop();
      this.musicElement = null;
    }
  }

  /**
   * Fade in music over duration
   */
  private fadeInMusic(duration: number): void {
    if (!this.musicElement) return;

    const startVolume = 0;
    const targetVolume = this.musicVolume * this.masterVolume;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = (currentTime - startTime) / 1000;
      const progress = Math.min(elapsed / duration, 1);

      if (this.musicElement) {
        this.musicElement.volume = startVolume + (targetVolume - startVolume) * progress;
      }

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }

  /**
   * Fade out music over duration
   */
  private fadeOutMusic(duration: number): void {
    if (!this.musicElement) return;

    const startVolume = this.musicElement.volume;
    const startTime = performance.now();
    const musicElement = this.musicElement;

    const animate = (currentTime: number) => {
      const elapsed = (currentTime - startTime) / 1000;
      const progress = Math.min(elapsed / duration, 1);

      musicElement.volume = startVolume * (1 - progress);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        musicElement.pause();
        musicElement.currentTime = 0;
        this.musicElement = null;
      }
    };

    requestAnimationFrame(animate);
  }

  /**
   * Set master volume (0-1)
   */
  setMasterVolume(volume: number): void {
    this.masterVolume = Math.max(0, Math.min(1, volume));
    this.updateVolumes();
  }

  /**
   * Set music volume (0-1)
   */
  setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
    this.updateVolumes();
  }

  /**
   * Set SFX volume (0-1)
   */
  setSFXVolume(volume: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, volume));
  }

  /**
   * Update volumes on all playing sounds
   */
  private updateVolumes(): void {
    if (this.musicElement) {
      this.musicElement.volume = this.musicVolume * this.masterVolume;
    }
  }

  /**
   * Mute all audio
   */
  mute(): void {
    this.setMasterVolume(0);
  }

  /**
   * Unmute all audio
   */
  unmute(): void {
    this.setMasterVolume(GameConfig.MASTER_VOLUME);
  }

  /**
   * Get active sound count
   */
  getActiveSoundCount(): number {
    return this.sfxPool.getActiveCount();
  }

  /**
   * Get sound pool statistics
   */
  getSoundPoolStats() {
    return this.sfxPool.getStats();
  }

  /**
   * Destroy sound manager and stop all sounds
   */
  destroy(): void {
    this.stopMusic();
    this.sfxPool.releaseAll();
    this.soundMap.clear();

    if (this.musicFadeTimeout) {
      clearTimeout(this.musicFadeTimeout as any);
    }
  }
}

// Global sound manager instance
export const soundManager = new SoundManager();
