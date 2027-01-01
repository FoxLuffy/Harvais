import './ui/styles.css';
import { HarvaisGame } from './game/gameState';
import { UIOverlay } from './ui/overlay';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
const uiLayer = document.getElementById('ui-layer') as HTMLElement | null;

if (!canvas || !uiLayer) {
  throw new Error('Missing #game-canvas or #ui-layer mount elements');
}

const game = new HarvaisGame(canvas);
new UIOverlay(uiLayer, game);
game.startLoop();

// Register PWA Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore SW registration failure in local file/dev sandboxes
    });
  });
}
