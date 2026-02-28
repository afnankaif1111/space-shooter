/**
 * Input.ts - Keyboard and pointer input handling
 * 
 * Manages keyboard state and provides input queries.
 * Supports both keyboard and mouse/touch input.
 */

export interface InputState {
  moveLeft: boolean;
  moveRight: boolean;
  moveUp: boolean;
  moveDown: boolean;
  shoot: boolean;
  pause: boolean;
  debug: boolean;
  mouseX: number;
  mouseY: number;
}

export class Input {
  private keys: Map<string, boolean> = new Map();
  private state: InputState = {
    moveLeft: false,
    moveRight: false,
    moveUp: false,
    moveDown: false,
    shoot: false,
    pause: false,
    debug: false,
    mouseX: 0,
    mouseY: 0,
  };

  private canvasElement: HTMLCanvasElement;
  private keyMap = {
    // Movement
    ArrowLeft: 'moveLeft',
    KeyA: 'moveLeft',
    ArrowRight: 'moveRight',
    KeyD: 'moveRight',
    ArrowUp: 'moveUp',
    KeyW: 'moveUp',
    ArrowDown: 'moveDown',
    KeyS: 'moveDown',
    // Actions
    Space: 'shoot',
    Escape: 'pause',
  };

  constructor(canvasElement: HTMLCanvasElement) {
    this.canvasElement = canvasElement;
    this.setupEventListeners();
  }

  private setupEventListeners(): void {
    // Keyboard events
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    window.addEventListener('keyup', (e) => this.handleKeyUp(e));

    // Mouse events
    this.canvasElement.addEventListener('mousemove', (e) => this.handleMouseMove(e));
    this.canvasElement.addEventListener('mousedown', (e) => this.handleMouseDown(e));
    this.canvasElement.addEventListener('mouseup', (e) => this.handleMouseUp(e));

    // Touch events
    this.canvasElement.addEventListener('touchmove', (e) => this.handleTouchMove(e));
    this.canvasElement.addEventListener('touchstart', (e) => this.handleTouchStart(e));
    this.canvasElement.addEventListener('touchend', (e) => this.handleTouchEnd(e));

    // Debug mode toggle
    window.addEventListener('keydown', (e) => {
      if (e.code === 'Backquote') {
        this.state.debug = !this.state.debug;
      }
    });

    // Prevent default behavior for game keys
    window.addEventListener('keydown', (e) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    });
  }

  private handleKeyDown(e: KeyboardEvent): void {
    this.keys.set(e.code, true);
    
    const action = this.keyMap[e.code as keyof typeof this.keyMap];
    if (action) {
      (this.state as any)[action] = true;
    }
  }

  private handleKeyUp(e: KeyboardEvent): void {
    this.keys.set(e.code, false);
    
    const action = this.keyMap[e.code as keyof typeof this.keyMap];
    if (action) {
      (this.state as any)[action] = false;
    }
  }

  private handleMouseMove(e: MouseEvent): void {
    const rect = this.canvasElement.getBoundingClientRect();
    this.state.mouseX = e.clientX - rect.left;
    this.state.mouseY = e.clientY - rect.top;
  }

  private handleMouseDown(e: MouseEvent): void {
    if (e.button === 0) { // Left click
      this.state.shoot = true;
    }
  }

  private handleMouseUp(e: MouseEvent): void {
    if (e.button === 0) {
      this.state.shoot = false;
    }
  }

  private handleTouchMove(e: TouchEvent): void {
    if (e.touches.length > 0) {
      const rect = this.canvasElement.getBoundingClientRect();
      const touch = e.touches[0];
      this.state.mouseX = touch.clientX - rect.left;
      this.state.mouseY = touch.clientY - rect.top;
    }
  }

  private handleTouchStart(e: TouchEvent): void {
    if (e.touches.length > 0) {
      const rect = this.canvasElement.getBoundingClientRect();
      const touch = e.touches[0];
      this.state.mouseX = touch.clientX - rect.left;
      this.state.mouseY = touch.clientY - rect.top;
      this.state.shoot = true;
    }
  }

  private handleTouchEnd(e: TouchEvent): void {
    this.state.shoot = false;
  }

  /**
   * Get current input state
   */
  getState(): InputState {
    return { ...this.state };
  }

  /**
   * Check if a specific key is pressed
   */
  isKeyPressed(code: string): boolean {
    return this.keys.get(code) ?? false;
  }

  /**
   * Get movement direction as normalized vector
   */
  getMovementDirection(): { x: number; y: number } {
    let x = 0;
    let y = 0;

    if (this.state.moveLeft) x -= 1;
    if (this.state.moveRight) x += 1;
    if (this.state.moveUp) y -= 1;
    if (this.state.moveDown) y += 1;

    // Normalize diagonal movement
    const length = Math.sqrt(x * x + y * y);
    if (length > 0) {
      x /= length;
      y /= length;
    }

    return { x, y };
  }

  /**
   * Get shoot state
   */
  isShooting(): boolean {
    return this.state.shoot;
  }

  /**
   * Get pause state
   */
  isPausePressed(): boolean {
    return this.state.pause;
  }

  /**
   * Clear pause state (it's an event, not a continuous state)
   */
  clearPausePress(): void {
    this.state.pause = false;
  }

  /**
   * Get debug mode state
   */
  isDebugMode(): boolean {
    return this.state.debug;
  }

  /**
   * Get mouse/touch position
   */
  getMousePosition(): { x: number; y: number } {
    return {
      x: this.state.mouseX,
      y: this.state.mouseY,
    };
  }

  /**
   * Destroy input system
   */
  destroy(): void {
    this.keys.clear();
  }
}
