/**
 * EventBus.ts - Publish-Subscribe event system
 * 
 * Decouples game systems by using a centralized event bus.
 * Systems publish events, others subscribe and react.
 */

export interface GameEvent {
  type: string;
  data?: any;
}

export type EventHandler = (event: GameEvent) => void;

export class EventBus {
  private listeners: Map<string, EventHandler[]> = new Map();
  private eventHistory: GameEvent[] = [];
  private maxHistorySize = 100;

  /**
   * Subscribe to an event type
   */
  subscribe(eventType: string, handler: EventHandler): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, []);
    }

    const handlers = this.listeners.get(eventType)!;
    handlers.push(handler);

    // Return unsubscribe function
    return () => {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    };
  }

  /**
   * Alias for subscribe for convenience
   */
  on(eventType: string, handler: EventHandler): () => void {
    return this.subscribe(eventType, handler);
  }

  /**
   * Remove listener (alias for unsubscribe)
   */
  off(eventType: string, handler?: EventHandler): void {
    if (!handler) {
      this.clearListeners(eventType);
    } else {
      const handlers = this.listeners.get(eventType);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    }
  }

  /**
   * Subscribe to an event type once, then automatically unsubscribe
   */
  once(eventType: string, handler: EventHandler): () => void {
    const wrappedHandler = (event: GameEvent) => {
      handler(event);
      unsubscribe();
    };

    const unsubscribe = this.subscribe(eventType, wrappedHandler);
    return unsubscribe;
  }

  /**
   * Publish an event to all subscribers
   */
  publish(event: GameEvent): void {
    // Add to history for debugging
    this.eventHistory.push(event);
    if (this.eventHistory.length > this.maxHistorySize) {
      this.eventHistory.shift();
    }

    const handlers = this.listeners.get(event.type) || [];
    for (const handler of handlers) {
      handler(event);
    }
  }

  /**
   * Publish a simple event by type and optional data
   */
  emit(type: string, data?: any): void {
    this.publish({ type, data });
  }

  /**
   * Clear all listeners for a specific event type
   */
  clearListeners(eventType?: string): void {
    if (eventType) {
      this.listeners.delete(eventType);
    } else {
      this.listeners.clear();
    }
  }

  /**
   * Get listener count for debugging
   */
  getListenerCount(eventType: string): number {
    return this.listeners.get(eventType)?.length ?? 0;
  }

  /**
   * Get recent event history for debugging
   */
  getEventHistory(limit: number = 10): GameEvent[] {
    return this.eventHistory.slice(-limit);
  }
}

// Global event bus instance
export const eventBus = new EventBus();

// Common event types (organized by category)
export const GameEvents = {
  // Game lifecycle
  GAME_START: 'game:start',
  GAME_OVER: 'game:over',
  GAME_PAUSED: 'game:paused',
  GAME_RESUMED: 'game:resumed',
  LEVEL_CHANGED: 'game:levelChanged',
  WAVE_CHANGED: 'game:waveChanged',

  // Gameplay
  PLAYER_DAMAGED: 'player:damaged',
  PLAYER_DIED: 'player:died',
  PLAYER_HEALED: 'player:healed',
  SCORE_CHANGED: 'score:changed',
  COMBO_CHANGED: 'combo:changed',
  COMBO_RESET: 'combo:reset',

  // Entities
  ENEMY_SPAWNED: 'enemy:spawned',
  ENEMY_KILLED: 'enemy:killed',
  BOSS_SPAWNED: 'boss:spawned',
  BOSS_KILLED: 'boss:killed',
  BULLET_FIRED: 'bullet:fired',
  POWERUP_SPAWNED: 'powerup:spawned',
  POWERUP_COLLECTED: 'powerup:collected',

  // Effects
  SCREEN_SHAKE: 'effect:screenShake',
  CAMERA_ZOOM: 'effect:cameraZoom',
  SLOW_MOTION: 'effect:slowMotion',
  EXPLOSION: 'effect:explosion',

  // Audio
  SOUND_PLAY: 'sound:play',
  MUSIC_PLAY: 'music:play',
  MUSIC_STOP: 'music:stop',

  // UI
  STATE_CHANGED: 'state:changed',
};
