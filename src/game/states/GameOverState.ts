import { GameState } from '../core/StateMachine';
import { Game } from '../core/Game';
import { EventBus, type GameEvent } from '../core/EventBus';

export class GameOverState implements GameState {
  name: string = 'gameOver';
  game: Game;
  eventBus: EventBus;
  finalScore: number = 0;
  finalLevel: number = 0;

  constructor(game: Game, eventBus: EventBus) {
    this.game = game;
    this.eventBus = eventBus;

    // Listen for gameplay end event
    this.eventBus.on('gameplay:ended', (event: GameEvent) => {
      this.finalScore = event.data?.score ?? 0;
      this.finalLevel = event.data?.level ?? 0;
    });
  }

  onEnter(): void {
    console.log('[Game] Entering GameOverState');
    this.eventBus.emit('state:changed', { newState: 'gameOver' });
    this.eventBus.emit('state:gameOver:enter');
    window.addEventListener('keydown', this.handleKeyDown);
  }

  handleKeyDown = (e: KeyboardEvent): void => {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      this.restartGame();
    }
  };

  update(deltaTime: number): void {
    // Game over state doesn't update
  }

  render(ctx: CanvasRenderingContext2D): void {
    const canvas = ctx.canvas;

    // Gradient background
    const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    gradient.addColorStop(0, '#0a0e27');
    gradient.addColorStop(1, '#1a1a3e');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw game over text
    ctx.fillStyle = '#ff0000';
    ctx.font = 'bold 64px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width / 2, canvas.height / 2 - 100);

    // Draw final stats
    ctx.fillStyle = '#00ff00';
    ctx.font = 'bold 32px "Courier New", monospace';
    ctx.fillText(`Final Score: ${this.finalScore}`, canvas.width / 2, canvas.height / 2);
    ctx.fillText(`Level Reached: ${this.finalLevel}`, canvas.width / 2, canvas.height / 2 + 50);

    // Draw restart instructions
    ctx.fillStyle = '#00ffff';
    ctx.font = '18px "Courier New", monospace';
    ctx.fillText('Press SPACE to restart', canvas.width / 2, canvas.height / 2 + 120);

    // Draw some stars
    this.drawBackgroundStars(ctx, canvas.width, canvas.height);
  }

  private drawBackgroundStars(ctx: CanvasRenderingContext2D, width: number, height: number): void {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    for (let i = 0; i < 100; i++) {
      const seed = i * 17;
      const x = (seed * 71) % width;
      const y = (seed * 113) % height;
      const size = (seed % 3) + 1;
      ctx.fillRect(x, y, size, size);
    }
  }

  restartGame(): void {
    window.removeEventListener('keydown', this.handleKeyDown);
    this.eventBus.emit('state:gameOver:restart');
    this.game.stateMachine.setState('menu');
  }

  onExit(): void {
    console.log('[Game] Exiting GameOverState');
    window.removeEventListener('keydown', this.handleKeyDown);
    this.eventBus.emit('state:gameOver:exit');
  }
}
