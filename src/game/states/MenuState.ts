import { GameState } from '../core/StateMachine';
import { Game } from '../core/Game';
import { EventBus } from '../core/EventBus';

export class MenuState implements GameState {
  name: string = 'menu';
  game: Game;
  eventBus: EventBus;
  showMenu: boolean = true;

  constructor(game: Game, eventBus: EventBus) {
    this.game = game;
    this.eventBus = eventBus;
  }

  onEnter(): void {
    console.log('[Game] Entering MenuState');
    this.showMenu = true;

    this.eventBus.emit('state:changed', { newState: 'menu' });
    // Emit event so React can show the menu UI
    this.eventBus.emit('state:menu:enter');

    // Set up keyboard shortcuts
    window.addEventListener('keydown', this.handleKeyDown);
  }

  handleKeyDown = (e: KeyboardEvent): void => {
    // Space or Enter to start
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      this.startGame();
    }
  };

  update(deltaTime: number): void {
    // Menu state doesn't update game logic
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Render background only, menu UI handled by React
    const canvas = ctx.canvas;

    // Gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0a0e27');
    gradient.addColorStop(1, '#1a1a3e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw title and instructions (canvas-based for now)
    ctx.fillStyle = '#00ff00';
    ctx.font = 'bold 48px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('SPACE SHOOTER', canvas.width / 2, canvas.height / 2 - 100);

    ctx.fillStyle = '#00ffff';
    ctx.font = '20px "Courier New", monospace';
    ctx.fillText('Press SPACE or click START to begin', canvas.width / 2, canvas.height / 2 + 80);

    // Draw some animated stars as background
    this.drawBackgroundStars(ctx, canvas.width, canvas.height);
  }

  private drawBackgroundStars(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    for (let i = 0; i < 100; i++) {
      const seed = i * 17;
      const x = (seed * 71) % width;
      const y = (seed * 113) % height;
      const size = (seed % 3) + 1;
      ctx.fillRect(x, y, size, size);
    }
  }

  startGame(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    this.eventBus.emit('state:playing:enter');
    this.game.stateMachine.setState('playing');
  }

  onExit(): void {
    console.log('[Game] Exiting MenuState');
    window.removeEventListener('keydown', this.handleKeyDown);
    this.eventBus.emit('state:menu:exit');
  }
}
