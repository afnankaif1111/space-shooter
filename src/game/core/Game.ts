/**
 * Game.ts - Main game orchestrator
 * 
 * Coordinates all game systems: loop, renderer, input, state machine.
 * Entry point for game initialization and management.
 */

import { GameLoop, GameLoopCallback } from './Loop';
import { Renderer } from './Renderer';
import { Input } from './Input';
import { StateMachine, GameState } from './StateMachine';
import { eventBus, GameEvents } from './EventBus';
import { GameConfig } from '../config/GameConfig';

export class Game implements GameLoopCallback {
  private canvas: HTMLCanvasElement;
  private loop: GameLoop;
  renderer: Renderer;
  input: Input;
  stateMachine: StateMachine;
  eventBus = eventBus;
  camera: any; // Will be set from renderer
  private isInitialized: boolean = false;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.renderer = new Renderer(canvas);
    this.loop = new GameLoop(60);
    this.input = new Input(canvas);
    this.stateMachine = new StateMachine();
    this.camera = this.renderer.camera;
  }

  /**
   * Initialize the game
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    console.log('[Game] Initializing...');

    // Setup canvas to fixed internal resolution
    this.canvas.width = GameConfig.INTERNAL_WIDTH;
    this.canvas.height = GameConfig.INTERNAL_HEIGHT;

    // Register with loop
    this.loop.addCallback(this);

    // Import and register states
    const { MenuState } = await import('../states/MenuState');
    const { PlayingState } = await import('../states/PlayingState');
    const { PausedState } = await import('../states/PausedState');
    const { GameOverState } = await import('../states/GameOverState');

    this.stateMachine.registerState('menu', new MenuState(this, eventBus));
    this.stateMachine.registerState('playing', new PlayingState(this, eventBus));
    this.stateMachine.registerState('paused', new PausedState(this, eventBus));
    this.stateMachine.registerState('gameOver', new GameOverState(this, eventBus));

    // Set initial state
    this.stateMachine.setState('menu');

    this.isInitialized = true;
    console.log('[Game] Initialized');
  }

  /**
   * Start the game
   */
  start(): void {
    this.initialize().then(() => {
      console.log('[Game] Starting...');
      this.loop.start();
      eventBus.emit(GameEvents.GAME_START);
    });
  }

  /**
   * Stop the game
   */
  stop(): void {
    console.log('[Game] Stopping...');
    this.loop.stop();
    eventBus.emit(GameEvents.GAME_OVER);
  }

  /**
   * Pause the game
   */
  pause(): void {
    if (this.loop.isActive()) {
      this.loop.setTimeScale(0);
      eventBus.emit(GameEvents.GAME_PAUSED);
    }
  }

  /**
   * Resume the game
   */
  resume(): void {
    if (this.loop.isActive()) {
      this.loop.setTimeScale(1.0);
      eventBus.emit(GameEvents.GAME_RESUMED);
    }
  }

  /**
   * Register a game state
   */
  registerState(key: string, state: GameState): void {
    this.stateMachine.registerState(key, state);
  }

  /**
   * Transition to a state
   */
  transitionToState(key: string): boolean {
    const result = this.stateMachine.transitionTo(key);
    if (result) {
      eventBus.emit(GameEvents.STATE_CHANGED, { newState: key });
    }
    return result;
  }

  /**
   * Get current state
   */
  getCurrentState(): GameState | null {
    return this.stateMachine.getCurrentState();
  }

  /**
   * Get the event bus
   */
  getEventBus() {
    return eventBus;
  }

  /**
   * Get renderer
   */
  getRenderer(): Renderer {
    return this.renderer;
  }

  /**
   * Get input system
   */
  getInput(): Input {
    return this.input;
  }

  /**
   * Get game loop
   */
  getLoop(): GameLoop {
    return this.loop;
  }

  /**
   * Get canvas element
   */
  getCanvas(): HTMLCanvasElement {
    return this.canvas;
  }

  /**
   * Game loop callback: update
   */
  update(deltaTime: number): void {
    // Update camera
    this.renderer.updateCamera(deltaTime);

    // Handle pause input
    if (this.input.isPausePressed()) {
      this.input.clearPausePress();
      if (this.loop.getTimeScale() > 0) {
        this.pause();
      } else {
        this.resume();
      }
    }

    // Update current game state
    this.stateMachine.update(deltaTime);
  }

  /**
   * Game loop callback: render
   */
  render(): void {
    this.renderer.beginFrame();

    // Render current game state
    this.stateMachine.render(this.renderer.getOffscreenContext());

    this.renderer.endFrame();

    // Render UI overlay (debug info, etc)
    if (this.input.isDebugMode()) {
      this.renderDebugOverlay();
    }
  }

  /**
   * Render debug information overlay
   */
  private renderDebugOverlay(): void {
    const fps = this.loop.getFPS();
    const timeScale = this.loop.getTimeScale();
    
    this.renderer.drawUI((ctx) => {
      ctx.fillStyle = 'rgba(0, 255, 136, 0.8)';
      ctx.font = '12px monospace';
      ctx.textAlign = 'left';

      let y = 20;
      const lineHeight = 16;

      ctx.fillText(`FPS: ${fps}`, 10, y);
      y += lineHeight;
      ctx.fillText(`Time Scale: ${timeScale.toFixed(2)}x`, 10, y);
      y += lineHeight;
      ctx.fillText(`Frame: ${this.loop.getFrameCount()}`, 10, y);

      // Draw debug info from event bus
      const recentEvents = eventBus.getEventHistory(3);
      y += lineHeight * 2;
      ctx.fillText('Recent Events:', 10, y);
      y += lineHeight;
      for (const event of recentEvents) {
        ctx.fillText(`  ${event.type}`, 10, y);
        y += lineHeight;
      }
    });
  }

  /**
   * Handle window resize
   */
  handleResize(): void {
    if (this.canvas.parentElement) {
      const rect = this.canvas.parentElement.getBoundingClientRect();
      const scale = Math.min(rect.width / GameConfig.INTERNAL_WIDTH, rect.height / GameConfig.INTERNAL_HEIGHT);
      this.canvas.style.width = GameConfig.INTERNAL_WIDTH * scale + 'px';
      this.canvas.style.height = GameConfig.INTERNAL_HEIGHT * scale + 'px';
    }
  }

  /**
   * Destroy game
   */
  destroy(): void {
    console.log('[Game] Destroying...');
    this.stop();
    this.input.destroy();
    this.loop.removeCallback(this);
    eventBus.clearListeners();
  }

  /**
   * Apply slow-motion effect
   */
  slowMotion(duration: number, timescale: number = GameConfig.SLOW_MO_TIMESCALE): void {
    let elapsed = 0;
    const originalScale = this.loop.getTimeScale();

    const slowMoHandler = () => {
      elapsed += 1 / 60; // Assume 60 FPS for timing
      if (elapsed >= duration) {
        this.loop.setTimeScale(originalScale);
        eventBus.publish({ type: GameEvents.SLOW_MOTION, data: { active: false } });
      } else {
        this.loop.setTimeScale(timescale);
      }
    };

    // Simple slow-mo implementation
    this.loop.setTimeScale(timescale);
    eventBus.publish({ type: GameEvents.SLOW_MOTION, data: { active: true } });

    // Schedule reset after duration
    setTimeout(() => {
      this.loop.setTimeScale(originalScale);
      eventBus.publish({ type: GameEvents.SLOW_MOTION, data: { active: false } });
    }, duration * 1000);
  }
}
