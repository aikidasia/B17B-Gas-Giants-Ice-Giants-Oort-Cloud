import { SolarExtremesGame } from './game';

async function boot(): Promise<void> {
  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }
  } catch {
    // Continue even if font readiness check fails
  }

  const game = new SolarExtremesGame();
  await game.init();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    boot().catch((err) => console.error('Solar Extremes Atlas boot error:', err));
  });
} else {
  boot().catch((err) => console.error('Solar Extremes Atlas boot error:', err));
}
