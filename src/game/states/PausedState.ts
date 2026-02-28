import { GameState } from '../core/StateMachine';
import { Game } from '../core/Game';
import { EventBus } from '../core/EventBus';

export class PausedState implements GameState {
  name: string = 'paused';
  game: Game;
  eventBus: EventBus;
  previousState: GameState | null = null;

  constructor(game: Game, eventBus: EventBus) {
    this.game = game;
    this.eventBus = eventBus;
  }

  onEnter(): void {
    console.log('[Game] Entering PausedState');
    this.eventBus.emit('state:changed', { newState: 'paused' });
    this.eventBus.emit('state:paused:enter');
    window.addEventListener('keydown', this.handleKeyDown);
  }

  handleKeyDown = (e: KeyboardEvent): void => {
    if (e.code === 'KeyP' || e.code === 'Escape') {
      e.preventDefault();
      this.resume();
    }
  };

  update(deltaTime: number): void {
    // Don't update while paused
  }

  render(ctx: CanvasRenderingContext2D): void {
    // Draw semi-transparent overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // Draw pause text
    ctx.fillStyle = '#ffff00';
    ctx.font = 'bold 48px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', ctx.canvas.width / 2, ctx.canvas.height / 2 - 40);

    ctx.fillStyle = '#00ffff';
    ctx.font = '18px "Courier New", monospace';
    ctx.fillText('Press P or ESC to resume', ctx.canvas.width / 2, ctx.canvas.height / 2 + 40);
  }

  resume(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    this.game.stateMachine.setState('playing');
  }

  onExit(): void {
    console.log('[Game] Exiting PausedState');
    window.removeEventListener('keydown', this.handleKeyDown);
    this.eventBus.emit('state:paused:exit');
  }
}
