import { OrbitalTerrainGame } from './engine/game';
import { HudController } from './ui/hud';
import type { GameHandle } from './types';

async function bootstrap(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Proceed if fonts API is unavailable
  }

  const canvas = document.getElementById('gameCanvas') as HTMLCanvasElement | null;
  if (!canvas) {
    throw new Error('Missing #gameCanvas element');
  }

  const game = new OrbitalTerrainGame(canvas);
  new HudController(game);

  const handle: GameHandle = {
    get state() {
      return game.getStateSnapshot();
    },
    sim(seconds: number) {
      game.sim(seconds);
    },
    pause() {
      game.pause();
    },
    resume() {
      game.resume();
    },
    startGame(skipTutorial?: boolean) {
      game.startGame(skipTutorial);
    },
    sortActiveTile(sculptor) {
      return game.sortActiveTile(sculptor);
    },
    selectWorldDeduction(worldId) {
      return game.selectWorldDeduction(worldId);
    },
    setSensorMode(mode) {
      game.setSensorMode(mode);
    },
    toggleReliefScanner() {
      game.toggleReliefScanner();
    },
    dismissPopup() {
      game.dismissPopup();
    },
    openGlossary() {
      game.openGlossary();
    },
    closeGlossary() {
      game.closeGlossary();
    },
  };

  window.game = handle;

  // Handle WebGL/canvas context teardown cleanly
  window.addEventListener('beforeunload', () => {
    game.dispose();
  });

  await game.init();
}

bootstrap().catch((err) => {
  console.error('[OrbitalTerrainSorter] Boot error:', err);
});
