import './ui/styles.css';
import { HarvaisGame } from './game/gameState';
import { monetization } from './services/monetization';
import { UIOverlay } from './ui/overlay';

const appEl = document.getElementById('app') as HTMLElement | null;
const shellEl = document.getElementById('stage-shell') as HTMLElement | null;
const canvas = document.getElementById('game-canvas') as HTMLCanvasElement | null;
const uiLayer = document.getElementById('ui-layer') as HTMLElement | null;

if (!appEl || !shellEl || !canvas || !uiLayer) {
  throw new Error('Missing #app, #stage-shell, #game-canvas, or #ui-layer mount elements');
}

const TARGET_ASPECT = 9 / 16;

/**
 * Dynamically adapts #stage-shell and #game-canvas across every mobile & foldable form factor:
 * - Fold Closed (very tall/narrow cover screen, e.g. 23:9): #stage-shell fills 100% of safe
 *   viewport height so menus & HUD never look cramped, while #game-canvas stays exact 9:16
 *   centered vertically between the top & bottom HUD bars.
 * - Fold Open / Tablet / Desktop (square or landscape inner screen): #stage-shell fits the full
 *   safe height at exact 9:16, centered with brass framing and zero clipping.
 */
function syncResponsiveViewport(): void {
  if (!appEl || !shellEl || !canvas) return;
  const cs = window.getComputedStyle(appEl);
  const padX = (parseFloat(cs.paddingLeft) || 0) + (parseFloat(cs.paddingRight) || 0);
  const padY = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);

  const rawW = window.visualViewport?.width ?? window.innerWidth;
  const rawH = window.visualViewport?.height ?? window.innerHeight;
  const availW = Math.max(260, Math.floor(rawW - padX));
  const availH = Math.max(420, Math.floor(rawH - padY));
  const ratio = availW / availH;

  const isTallCover = ratio < TARGET_ASPECT - 0.015;
  const isWideUnfolded = ratio > TARGET_ASPECT + 0.06;

  shellEl.classList.toggle('tall-screen', isTallCover);
  shellEl.classList.toggle('wide-screen', isWideUnfolded);

  if (isTallCover) {
    // Tall/narrow cover screen (e.g. Z Fold closed): shell fills full height; canvas keeps exact 9:16
    shellEl.style.width = `${availW}px`;
    shellEl.style.height = `${availH}px`;
    const canvasW = availW;
    const canvasH = Math.min(availH, Math.round(availW / TARGET_ASPECT));
    canvas.style.width = `${canvasW}px`;
    canvas.style.height = `${canvasH}px`;
    shellEl.classList.toggle('compact-narrow', availW < 375);
  } else {
    // Standard 9:16, unfolded square foldable, tablet, or desktop: exact 9:16 shell fitted to safe height
    const shellH = availH;
    const shellW = Math.min(availW, Math.round(shellH * TARGET_ASPECT));
    shellEl.style.width = `${shellW}px`;
    shellEl.style.height = `${shellH}px`;
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    shellEl.classList.toggle('compact-narrow', shellW < 375);
  }
}

let settleTimer1: number | null = null;
let settleTimer2: number | null = null;
function scheduleViewportSync(): void {
  syncResponsiveViewport();
  if (settleTimer1 !== null) window.clearTimeout(settleTimer1);
  if (settleTimer2 !== null) window.clearTimeout(settleTimer2);
  // Foldables often finish hinge/viewport animation 120-350ms after the initial resize event
  settleTimer1 = window.setTimeout(syncResponsiveViewport, 150);
  settleTimer2 = window.setTimeout(syncResponsiveViewport, 360);
}

syncResponsiveViewport();
window.addEventListener('resize', scheduleViewportSync);
window.addEventListener('orientationchange', scheduleViewportSync);
window.visualViewport?.addEventListener('resize', scheduleViewportSync);
screen.orientation?.addEventListener?.('change', scheduleViewportSync);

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
