import './ui/styles.css';
import { HarvaisGame } from './game/gameState';
import { monetization } from './services/monetization';
import { UIOverlay } from './ui/overlay';

const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
const uiLayer = document.getElementById('ui-layer') as HTMLElement | null;

if (!canvas || !uiLayer) {
  throw new Error('Missing #game-canvas or #ui-layer mount elements');
}

const game = new HarvaisGame(canvas);
new UIOverlay(uiLayer, game);
game.startLoop();

// Initialize Android AdMob & RevenueCat Play Billing (safe no-op in web browsers)
void monetization.init();

// Register PWA Service Worker (Web only, skipped inside native Capacitor WebView)
if ('serviceWorker' in navigator && !monetization.isNativeAndroid()) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {
      // Ignore SW registration failure in local file/dev sandboxes
    });
  });
}
