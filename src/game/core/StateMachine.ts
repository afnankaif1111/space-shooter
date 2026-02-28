/**
 * StateMachine.ts - Finite State Machine implementation
 * 
 * Provides a base class for game states following AAA game engine patterns.
 * Each state has four lifecycle methods: onEnter, update, render, onExit.
 */

export interface GameState {
  name?: string;
  onEnter(): void;
  update(deltaTime: number): void;
  render(ctx: CanvasRenderingContext2D): void;
  onExit(): void;
}

export class StateMachine {
  currentState: GameState | null = null;
  private previousState: GameState | null = null;
  private states: Map<string, GameState> = new Map();

  /**
   * Register a state with a key
   */
  registerState(key: string, state: GameState): void {
    this.states.set(key, state);
  }

  /**
   * Set state (alias for transitionTo for convenience)
   */
  setState(key: string): boolean {
    return this.transitionTo(key);
  }

  /**
   * Transition to a new state
   * Calls onExit on current state, then onEnter on new state
   */
  transitionTo(key: string): boolean {
    const newState = this.states.get(key);
    
    if (!newState) {
      console.warn(`State '${key}' not found in state machine`);
      return false;
    }

    // Exit current state
    if (this.currentState) {
      this.currentState.onExit();
    }

    this.previousState = this.currentState;
    this.currentState = newState;
    this.currentState.onEnter();

    return true;
  }

  /**
   * Get current state
   */
  getCurrentState(): GameState | null {
    return this.currentState;
  }

  /**
   * Get previous state (for transitions back)
   */
  getPreviousState(): GameState | null {
    return this.previousState;
  }

  /**
   * Update current state
   */
  update(deltaTime: number): void {
    if (this.currentState) {
      this.currentState.update(deltaTime);
    }
  }

  /**
   * Render current state
   */
  render(ctx: CanvasRenderingContext2D): void {
    if (this.currentState) {
      this.currentState.render(ctx);
    }
  }

  /**
   * Get state by key for debugging
   */
  getState(key: string): GameState | undefined {
    return this.states.get(key);
  }

  /**
   * Get all registered states (for debugging)
   */
  getAllStates(): string[] {
    return Array.from(this.states.keys());
  }
}
