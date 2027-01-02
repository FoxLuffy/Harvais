import { sfx } from '../audio/sfx';
import { ACHIEVEMENTS, getAchievementById } from '../game/achievements';
import { getLocalizedIntentDescription } from '../game/entities';
import type { HarvaisGame } from '../game/gameState';
import {
  ASCENSION_NL,
  ENEMY_NL,
  ENGINE_MOD_NL,
  PIGMENT_NL,
  SKILL_NL,
  STAGE_NL,
  t,
  tRarity,
} from '../game/i18n';
import {
  ASCENSION_MODIFIERS,
  CHARACTER_UNLOCK_COSTS,
  ENGINE_MOD_CATALOG,
  getAscensionMultipliers,
  PIGMENT_CATALOG,
  saveMetaProgress,
} from '../game/meta';
import { getSkillById, getSkillUpgradePreview, SKILL_POOL } from '../game/skills';
import { getPrologueForVictories, getVictoryEpilogue } from '../game/story';
import type { EngineModId, HeroId, Language, LilStance, PigmentType, SkillDef } from '../game/types';
import { getMapNode, NODE_META } from '../game/worldMap';
import { monetization, type SimulatedAdPrompt } from '../services/monetization';

export class UIOverlay {
  private root: HTMLElement;
  private game: HarvaisGame;
  private forgeTab: 'forge' | 'palette' = 'forge';
  private showDeckModal = false;
  private showSettingsModal = false;
  private showRemoveAdsModal = false;
  private activeSimAd: SimulatedAdPrompt | null = null;
  private simAdCountdown = 0;
  private simAdInterval: number | null = null;
  private confirmAbandon = false;
  private confirmReset = false;

  constructor(root: HTMLElement, game: HarvaisGame) {
    this.root = root;
    this.game = game;
    this.game.subscribe(() => this.render());
    monetization.onAdFreeChange(() => this.render());
    monetization.setSimulatedAdHandler((prompt) => this.handleSimulatedAd(prompt));
    this.render();
  }

  private handleSimulatedAd(prompt: SimulatedAdPrompt | null): void {
    if (this.simAdInterval !== null) {
      window.clearInterval(this.simAdInterval);
      this.simAdInterval = null;
    }
    this.activeSimAd = prompt;
    if (prompt) {
      this.simAdCountdown = prompt.seconds;
      this.simAdInterval = window.setInterval(() => {
        this.simAdCountdown--;
        if (this.simAdCountdown <= 0) {
          if (this.simAdInterval !== null) {
            window.clearInterval(this.simAdInterval);
            this.simAdInterval = null;
          }
          const done = this.activeSimAd;
          this.activeSimAd = null;
          done?.resolve(true);
        }
        this.render();
      }, 1000);
    }
    this.render();
  }

  private lang(): Language {
    return this.game.meta.language ?? 'en';
  }

  private locPigment(id: PigmentType) {
    const base = PIGMENT_CATALOG[id];
    if (this.lang() === 'nl') {
      return { ...base, ...PIGMENT_NL[id] };
    }
    return base;
  }

  private locEngineMod(id: EngineModId) {
    const base = ENGINE_MOD_CATALOG[id];
    if (this.lang() === 'nl') {
      return { ...base, ...ENGINE_MOD_NL[id] };
    }
    return base;
  }

  private locSkill(skill: SkillDef) {
    if (this.lang() === 'nl' && SKILL_NL[skill.id]) {
      return { ...skill, ...SKILL_NL[skill.id] };
    }
    return skill;
  }

  public render(): void {
    const screen = this.game.run.screen;

    if (screen === 'title') {
      this.renderTitleScreen();
    } else if (screen === 'forge') {
      this.renderForgeScreen();
    } else if (screen === 'achievements') {
      this.renderAchievementsScreen();
    } else if (screen === 'world_map') {
      this.renderWorldMapScreen();
    } else if (screen === 'playing') {
      this.renderBattleHUD();
    } else if (screen === 'draft') {
      this.renderDraftScreen();
    } else if (screen === 'shop') {
      this.renderShopScreen();
    } else if (screen === 'event') {
      this.renderEventScreen();
    } else if (screen === 'rest') {
      this.renderRestScreen();
    } else if (screen === 'treasure') {
      this.renderTreasureScreen();
    } else if (screen === 'victory' || screen === 'defeat') {
      this.renderEndScreen(screen === 'victory');
    }

    // Overlays that persist across ALL screens
    if (this.showSettingsModal) {
      this.appendSettingsModal();
    }
    if (this.showRemoveAdsModal) {
      this.appendRemoveAdsModal();
    }
    if (this.game.run.activeStory) {
      this.appendStoryOverlay();
    }
    if (this.activeSimAd) {
      this.appendSimulatedAdOverlay();
    }
    if (this.game.toasts.length > 0) {
      this.appendToastsOverlay();
    }
  }

  private appendSimulatedAdOverlay(): void {
    const sim = this.activeSimAd;
    if (!sim) return;
    const lang = this.lang();
    const box = document.createElement('div');
    box.className = 'modal-screen translucent';
    box.style.zIndex = '50';
    box.style.justifyContent = 'center';
    box.style.textAlign = 'center';
    box.innerHTML = `
      <div class="slate-box" style="border-color:#fde047;padding:20px 16px;">
        <div class="title-kicker">📺 ${t(lang, 'simAdTitle')}</div>
        <h3 style="font-size:18px;margin:8px 0;">${sim.label}</h3>
        <div style="font-size:32px;font-weight:900;color:#fde047;margin:12px 0;">
          ${Math.max(1, this.simAdCountdown)}s
        </div>
        <p style="font-size:11.5px;color:#cbd5e1;">${t(lang, 'simAdWait', { sec: Math.max(1, this.simAdCountdown) })}</p>
        ${
          sim.kind === 'rewarded'
            ? `<button class="mini-btn" id="btn-sim-cancel" style="margin-top:14px;border-color:#ef4444;color:#fca5a5;">✕ ${t(lang, 'simAdCancel')}</button>`
            : ''
        }
      </div>
    `;
    this.root.appendChild(box);
    box.querySelector('#btn-sim-cancel')?.addEventListener('click', () => {
      if (this.simAdInterval !== null) {
        window.clearInterval(this.simAdInterval);
        this.simAdInterval = null;
      }
      const cur = this.activeSimAd;
      this.activeSimAd = null;
      cur?.resolve(false);
    });
  }

  private appendRemoveAdsModal(): void {
    const lang = this.lang();
    const adFree = monetization.isAdFree();
    const price = monetization.getRemoveAdsPrice();
    const isTest = !monetization.isRealBillingConfigured();

    const modal = document.createElement('div');
    modal.className = 'modal-screen translucent';
    modal.style.zIndex = '28';
    modal.innerHTML = `
      <div class="hud-row">
        <span style="font-family:Georgia,serif;font-weight:900;color:#fde08d;font-size:15px;">👑 ${t(lang, 'removeAdsTitle')}</span>
        <button class="mini-btn" id="btn-close-ads">✕ ${t(lang, 'close')}</button>
      </div>

      <div class="slate-box" style="border-color:#fbbf24;text-align:center;padding:16px 14px;">
        <div style="font-size:40px;">👑</div>
        <h3 style="font-size:16px;margin:6px 0;">${t(lang, 'removeAdsPitch')}</h3>
        <div style="text-align:left;margin-top:10px;display:flex;flex-direction:column;gap:6px;font-size:12px;color:#f1f5f9;">
          <div>✓ ${t(lang, 'removeAdsPerk1')}</div>
          <div>✓ ${t(lang, 'removeAdsPerk2')}</div>
          <div>✓ ${t(lang, 'removeAdsPerk3')}</div>
        </div>
        ${
          isTest
            ? `<p style="margin-top:10px;font-size:10px;color:#93c5fd;">ℹ ${t(lang, 'purchaseTestNote')}</p>`
            : ''
        }
      </div>

      <div style="margin-top:auto;display:flex;flex-direction:column;gap:9px;">
        ${
          adFree
            ? `<button class="secondary-cta" disabled style="border-color:#34d399;color:#86efac;">✓ ${t(lang, 'adFreeOwnedBadge')}</button>`
            : `<button class="primary-cta" id="btn-buy-adfree">👑 ${t(lang, 'buyRemoveAdsBtn', { price })}</button>`
        }
        <button class="secondary-cta" id="btn-restore-iap">↺ ${t(lang, 'restorePurchasesBtn')}</button>
      </div>
    `;
    this.root.appendChild(modal);

    modal.querySelector('#btn-close-ads')?.addEventListener('click', () => {
      sfx.playUiClick();
      this.showRemoveAdsModal = false;
      this.render();
    });
    modal.querySelector('#btn-buy-adfree')?.addEventListener('click', async () => {
      const res = await monetization.purchaseRemoveAds();
      if (res.success) {
        sfx.playVictory();
        this.showRemoveAdsModal = false;
        this.game.pushToast('👑', t(lang, 'purchaseSuccess'), undefined, '#fde047', 4.5);
      }
    });
    modal.querySelector('#btn-restore-iap')?.addEventListener('click', async () => {
      const res = await monetization.restorePurchases();
      if (res.restored) {
        sfx.playStageClear();
        this.showRemoveAdsModal = false;
        this.game.pushToast('👑', t(lang, 'restoreSuccess'), undefined, '#4ade80', 4.0);
      } else {
        this.game.pushToast('ℹ', t(lang, 'restoreNone'), undefined, '#94a3b8', 3.5);
      }
    });
  }

  private appendToastsOverlay(): void {
    const stack = document.createElement('div');
    stack.className = 'toast-stack';
    stack.innerHTML = this.game.toasts
      .map(
        (toast) => `
          <div class="toast-card" data-toast-id="${toast.id}" style="border-color:${toast.accent};">
            <span class="toast-icon">${toast.icon}</span>
            <div style="flex:1;min-width:0;">
              <div class="toast-title" style="color:${toast.accent};">${toast.title}</div>
              ${toast.subtitle ? `<div class="toast-sub">${toast.subtitle}</div>` : ''}
            </div>
          </div>
        `
      )
      .join('');
    this.root.appendChild(stack);
    stack.querySelectorAll<HTMLElement>('[data-toast-id]').forEach((el) => {
      el.addEventListener('click', () => {
        this.game.dismissToast(el.dataset.toastId!);
      });
    });
  }

  // =========================================================
  // TITLE SCREEN & ASCENSION SELECTOR
  // =========================================================

  private renderTitleScreen(): void {
    const lang = this.lang();
    const { meta, savedRunPreview } = this.game;
    const ascBase = ASCENSION_MODIFIERS[meta.selectedAscension] ?? ASCENSION_MODIFIERS[0];
    const ascLoc = lang === 'nl' ? ASCENSION_NL[meta.selectedAscension] ?? ascBase : ascBase;
    const mod = this.locEngineMod(meta.selectedEngineMod);
    const pig = this.locPigment(meta.selectedStartingPigment);
    const cycleNum = Math.min(3, meta.victories + 1);

    let savedBannerHtml = '';
    if (savedRunPreview) {
      const sr = savedRunPreview.run;
      const skillCnt = Object.values(sr.skills).reduce((a, b) => a + b, 0);
      savedBannerHtml = `
        <div class="slate-box" style="border-color:#4ade80;background:linear-gradient(135deg,rgba(22,101,52,0.35),rgba(24,18,36,0.96));">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div style="flex:1;min-width:0;">
              <div style="font-size:12px;font-weight:900;color:#86efac;">💾 ${t(lang, 'continueRunBtn')}</div>
              <div style="font-size:10.5px;color:#e2e8f0;margin-top:2px;">
                ${t(lang, 'continueRunMeta', {
                  act: sr.actIndex + 1,
                  hp: sr.partyHp,
                  maxHp: sr.partyMaxHp,
                  skills: skillCnt,
                  asc: sr.ascension,
                })} ${sr.hasChromaticKey ? '• 🔑' : ''}
              </div>
            </div>
            <button class="buy-btn equipped" id="btn-continue-run">▶</button>
            <button class="mini-btn" id="btn-abandon-title" style="border-color:#ef4444;color:#fca5a5;">
              ${this.confirmAbandon ? t(lang, 'abandonConfirmBtn') : `🗑 ${t(lang, 'abandonRunBtn')}`}
            </button>
          </div>
        </div>
      `;
    }

    const allHeroIds: HeroId[] = ['harv', 'ais', 'lil'];
    const heroCardsHtml = allHeroIds
      .map((hid) => {
        const unlocked = meta.unlockedHeroes.includes(hid);
        const inDuo = meta.selectedDuo.includes(hid);
        const icon = hid === 'harv' ? '🏍️' : hid === 'ais' ? '🎨' : '🦊';
        const name =
          hid === 'harv'
            ? t(lang, 'harvTitle')
            : hid === 'ais'
            ? t(lang, 'aisTitle')
            : t(lang, 'lilTitle');
        const sub =
          hid === 'harv'
            ? `${t(lang, 'engineLabel')}: ${mod.name}`
            : hid === 'ais'
            ? `${t(lang, 'startPigmentLabel')}: ${pig.name}`
            : t(lang, 'lilShort');
        const accent = hid === 'harv' ? '#f59e0b' : hid === 'ais' ? '#38bdf8' : '#fb923c';
        if (!unlocked) {
          return `
            <div class="slate-box" style="opacity:0.65;border-style:dashed;padding:8px;">
              <div class="hud-row">
                <span style="font-size:12px;font-weight:900;color:#94a3b8;">🔒 ${icon} ${name}</span>
                <span class="badge common">⚙ ${CHARACTER_UNLOCK_COSTS.lil}</span>
              </div>
              <p style="margin-top:3px;font-size:10px;">${
                meta.victories >= 1 ? t(lang, 'forgePaletteBtn') : t(lang, 'lockedBeatAct3')
              }</p>
            </div>
          `;
        }
        return `
          <div class="slate-box" style="padding:8px;border-color:${inDuo ? accent : 'rgba(148,163,184,0.3)'};background:${
          inDuo ? 'rgba(42,32,62,0.96)' : 'rgba(24,18,34,0.85)'
        };">
            <div class="hud-row">
              <button class="mini-btn" data-pick-hero="${hid}" style="border-color:${inDuo ? accent : 'rgba(148,163,184,0.3)'};color:${inDuo ? '#fde08d' : '#cbd5e1'};flex:1;justify-content:flex-start;">
                <span>${inDuo ? '✓' : '+'} ${icon} ${name.split('—')[0].trim()}</span>
              </button>
              <button class="mini-btn" data-guide="${hid}" style="padding:3px 6px;">?</button>
            </div>
            <div style="font-size:10px;color:${accent};font-weight:700;margin-top:4px;">${sub}</div>
          </div>
        `;
      })
      .join('');

    const peaCardHtml = meta.peaUnlocked
      ? `
        <div class="slate-box" style="padding:8px;border-color:${meta.peaEquipped ? '#4ade80' : 'rgba(148,163,184,0.3)'};">
          <div class="hud-row">
            <button class="mini-btn" id="btn-toggle-pea" style="border-color:${meta.peaEquipped ? '#4ade80' : 'rgba(148,163,184,0.3)'};color:${meta.peaEquipped ? '#bbf7d0' : '#cbd5e1'};flex:1;justify-content:flex-start;">
              ${meta.peaEquipped ? t(lang, 'peaEquipOn') : t(lang, 'peaEquipOff')}
            </button>
            <button class="mini-btn" data-guide="pea" style="padding:3px 6px;">?</button>
          </div>
          <div style="font-size:10px;color:#86efac;margin-top:3px;">${t(lang, 'peaCardDesc')}</div>
        </div>
      `
      : `
        <div class="slate-box" style="opacity:0.65;border-style:dashed;padding:8px;">
          <div class="hud-row">
            <span style="font-size:12px;font-weight:900;color:#94a3b8;">🔒 🥜 ${t(lang, 'peaTitle')}</span>
            <span class="badge common">⚙ ${CHARACTER_UNLOCK_COSTS.pea}</span>
          </div>
          <p style="margin-top:3px;font-size:10px;">${
            meta.victories >= 1 ? t(lang, 'forgePaletteBtn') : t(lang, 'lockedBeatAct3')
          }</p>
        </div>
      `;

    this.root.innerHTML = `
      <div class="modal-screen">
        <div class="hud-row">
          <span class="mini-btn cog-pill">⚙ ${meta.cogs}</span>
          <div class="hud-actions">
            <button class="mini-btn" id="btn-remove-ads" style="${
              monetization.isAdFree()
                ? 'border-color:#34d399;color:#86efac;'
                : 'border-color:#fbbf24;color:#fde08d;'
            }">${monetization.isAdFree() ? t(lang, 'adFreeOwnedBadge') : `👑 ${t(lang, 'removeAdsBtn')}`}</button>
            <button class="mini-btn" id="btn-achievements">🏆 ${meta.achievements.length}/${ACHIEVEMENTS.length}</button>
            <button class="mini-btn" id="btn-prologue">📜</button>
            <button class="mini-btn" id="btn-settings">⚙️</button>
          </div>
        </div>

        <div class="title-crest">
          <div class="title-kicker">${t(lang, 'kicker')}</div>
          <div class="title-logo">HARVAIS</div>
          <div class="title-tagline">${t(lang, 'tagline')}</div>
          <div style="margin-top:4px;font-size:10.5px;font-weight:800;color:#e879f9;">
            📖 ${t(lang, 'cycleBadge', { cycle: cycleNum, secrets: meta.secretBossesDefeated.length })}
          </div>
        </div>

        ${savedBannerHtml}

        ${
          meta.hellUnlocked || meta.endlessUnlocked
            ? `
              <div class="slate-box" style="border-color:${
                meta.selectedWorldMode === 'hell'
                  ? '#ef4444'
                  : meta.selectedWorldMode === 'endless'
                  ? '#c084fc'
                  : 'rgba(148,163,184,0.45)'
              };background:${
                meta.selectedWorldMode === 'hell'
                  ? 'rgba(69,10,10,0.45)'
                  : meta.selectedWorldMode === 'endless'
                  ? 'rgba(59,7,100,0.45)'
                  : 'var(--slate-card)'
              };padding:8px 10px;">
                <div class="tab-row">
                  <button class="tab-btn ${meta.selectedWorldMode === 'realm' ? 'active' : ''}" id="mode-realm">${t(lang, 'realmModeBtn')}</button>
                  ${
                    meta.endlessUnlocked
                      ? `<button class="tab-btn ${meta.selectedWorldMode === 'endless' ? 'active' : ''}" id="mode-endless" style="${
                          meta.selectedWorldMode === 'endless'
                            ? 'border-color:#c084fc;color:#f5d0fe;background:rgba(126,34,206,0.48);'
                            : ''
                        }">${t(lang, 'endlessModeBtn')}</button>`
                      : ''
                  }
                  ${
                    meta.hellUnlocked
                      ? `<button class="tab-btn ${meta.selectedWorldMode === 'hell' ? 'active' : ''}" id="mode-hell" style="${
                          meta.selectedWorldMode === 'hell'
                            ? 'border-color:#ef4444;color:#fecaca;background:rgba(185,28,28,0.45);'
                            : ''
                        }">${t(lang, 'hellModeBtn')}</button>`
                      : ''
                  }
                </div>
                ${
                  meta.selectedWorldMode === 'hell'
                    ? `<div style="text-align:center;font-size:10px;font-weight:800;color:${
                        meta.hellAct4Unlocked ? '#fde047' : '#fca5a5'
                      };margin-top:5px;">${
                        meta.hellAct4Unlocked ? `😈 ${t(lang, 'hellAct4Ready')}` : `🔥 ${t(lang, 'hellAct4Locked')}`
                      }</div>`
                    : meta.selectedWorldMode === 'endless'
                    ? `<div style="text-align:center;font-size:10px;font-weight:800;color:#e9d5ff;margin-top:5px;">∞ ${t(lang, 'endlessRecord', {
                        act: Math.max(1, meta.bestEndlessAct),
                        encounters: meta.bestEndlessEncounters,
                      })}</div>`
                    : ''
                }
              </div>
            `
            : ''
        }

        <div class="shop-section-title" style="margin-top:0;">${t(lang, 'squadHeading')}</div>
        <div class="duo-grid">
          ${heroCardsHtml}
          ${peaCardHtml}
        </div>

        <div class="slate-box asc-box">
          <div class="asc-controls">
            <button class="asc-btn" id="asc-prev" ${meta.selectedAscension <= 0 ? 'disabled' : ''}>−</button>
            <div style="text-align:center;flex:1;">
              <div style="font-size:12.5px;font-weight:900;color:#fde08d;">${ascLoc.title}</div>
              <div style="font-size:10.5px;color:#b5abc2;margin-top:2px;">${ascLoc.effect}</div>
            </div>
            <button class="asc-btn" id="asc-next" ${meta.selectedAscension >= meta.highestAscensionUnlocked ? 'disabled' : ''}>+</button>
          </div>
          <div style="text-align:center;font-size:10px;color:#94a3b8;">
            ${t(lang, 'unlockedAsc', { max: meta.highestAscensionUnlocked, wins: meta.victories })}
          </div>
        </div>

        <div style="margin-top:auto;display:flex;flex-direction:column;gap:8px;">
          <button class="primary-cta" id="btn-play">⚔ ${t(lang, 'launchRun')}</button>
          <button class="tutorial-cta" id="btn-tutorial">
            <span>🎯 ${t(lang, 'tutorialBtn')}</span>
            <span class="badge ${meta.tutorialCompleted ? 'common' : 'legendary'}">
              ${meta.tutorialCompleted ? `✓ ${t(lang, 'tutorialDoneTag')}` : t(lang, 'tutorialNewTag')}
            </span>
          </button>
          <button class="secondary-cta" id="btn-forge">⚒ ${t(lang, 'forgePaletteBtn')} (⚙ ${meta.cogs})</button>
          <div class="studio-credit">✦ <span>${t(lang, 'madeBy')}</span> ✦</div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-continue-run')?.addEventListener('click', () => {
      this.confirmAbandon = false;
      this.game.continueSavedRun();
    });
    this.root.querySelector('#btn-abandon-title')?.addEventListener('click', () => {
      if (!this.confirmAbandon) {
        sfx.playUiClick();
        this.confirmAbandon = true;
        this.render();
      } else {
        this.confirmAbandon = false;
        this.game.abandonSavedRun();
      }
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-pick-hero]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.toggleSquadHero(btn.dataset.pickHero as HeroId);
      });
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-guide]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.openCharacterGuide(btn.dataset.guide as 'harv' | 'ais' | 'lil' | 'pea');
      });
    });
    this.root.querySelector('#btn-toggle-pea')?.addEventListener('click', () => {
      this.game.togglePeaEquipped();
    });
    this.root.querySelector('#btn-remove-ads')?.addEventListener('click', () => {
      sfx.unlock();
      sfx.playUiClick();
      this.showRemoveAdsModal = true;
      this.render();
    });
    this.root.querySelector('#btn-achievements')?.addEventListener('click', () =>
      this.game.openAchievements()
    );
    this.root.querySelector('#mode-realm')?.addEventListener('click', () =>
      this.game.setWorldMode('realm')
    );
    this.root.querySelector('#mode-endless')?.addEventListener('click', () =>
      this.game.setWorldMode('endless')
    );
    this.root.querySelector('#mode-hell')?.addEventListener('click', () =>
      this.game.setWorldMode('hell')
    );
    this.root.querySelector('#btn-settings')?.addEventListener('click', () => {
      sfx.unlock();
      sfx.playUiClick();
      this.confirmReset = false;
      this.showSettingsModal = true;
      this.render();
    });
    this.root.querySelector('#btn-prologue')?.addEventListener('click', () => {
      this.game.openStory(getPrologueForVictories(meta.victories));
    });
    this.root.querySelector('#asc-prev')?.addEventListener('click', () =>
      this.game.setAscension(meta.selectedAscension - 1)
    );
    this.root.querySelector('#asc-next')?.addEventListener('click', () =>
      this.game.setAscension(meta.selectedAscension + 1)
    );
    this.root.querySelector('#btn-play')?.addEventListener('click', () => {
      this.confirmAbandon = false;
      this.game.startNewRun();
    });
    this.root.querySelector('#btn-tutorial')?.addEventListener('click', () => this.game.startTutorial());
    this.root.querySelector('#btn-forge')?.addEventListener('click', () =>
      this.game.openScreen('forge')
    );
  }

  // =========================================================
  // SETTINGS MODAL (ENGLISH / DUTCH, AUDIO, STORY, TUTORIAL)
  // =========================================================

  private appendSettingsModal(): void {
    const lang = this.lang();
    const { meta } = this.game;

    const wrapper = document.createElement('div');
    wrapper.className = 'modal-screen translucent';
    wrapper.style.zIndex = '25';
    wrapper.innerHTML = `
      <div class="hud-row">
        <span style="font-family:Georgia,serif;font-weight:900;color:#fde08d;font-size:16px;">⚙️ ${t(lang, 'settingsTitle')}</span>
        <button class="mini-btn" id="btn-close-settings">✕ ${t(lang, 'close')}</button>
      </div>

      <div class="slate-box">
        <h3>🌐 ${t(lang, 'languageLabel')}</h3>
        <p>${t(lang, 'languageDesc')}</p>
        <div class="lang-toggle-row">
          <button class="lang-btn ${lang === 'en' ? 'active' : ''}" id="lang-en">🇬🇧 English</button>
          <button class="lang-btn ${lang === 'nl' ? 'active' : ''}" id="lang-nl">🇳🇱 Nederlands</button>
        </div>
      </div>

      <div class="shop-item">
        <div class="shop-info">
          <div class="s-name">🔊 ${t(lang, 'audioLabel')}</div>
          <div class="s-desc">${t(lang, 'audioDesc')}</div>
        </div>
        <button class="buy-btn ${!meta.muted ? 'equipped' : ''}" id="toggle-sfx">
          ${meta.muted ? t(lang, 'off') : t(lang, 'on')}
        </button>
      </div>

      <div class="shop-item">
        <div class="shop-info">
          <div class="s-name">📜 ${t(lang, 'storyToggleLabel')}</div>
          <div class="s-desc">${t(lang, 'storyToggleDesc')}</div>
        </div>
        <button class="buy-btn ${meta.showStory ? 'equipped' : ''}" id="toggle-story">
          ${meta.showStory ? t(lang, 'on') : t(lang, 'off')}
        </button>
      </div>

      <div class="shop-item">
        <div class="shop-info">
          <div class="s-name">🎯 ${t(lang, 'tutReenableLabel')}</div>
          <div class="s-desc">${t(lang, 'tutReenableDesc')}</div>
        </div>
        <button class="buy-btn select-btn" id="btn-reenable-tuts">
          ${t(lang, 'tutReenableBtn')}
        </button>
      </div>

      <div class="shop-item">
        <div class="shop-info">
          <div class="s-name">👑 ${t(lang, 'removeAdsTitle')}</div>
          <div class="s-desc">${monetization.isAdFree() ? t(lang, 'adFreeOwnedBadge') : t(lang, 'removeAdsPerk1')}</div>
        </div>
        <button class="buy-btn ${monetization.isAdFree() ? 'equipped' : ''}" id="btn-settings-adfree">
          ${monetization.isAdFree() ? '✓' : monetization.getRemoveAdsPrice()}
        </button>
      </div>

      <div class="slate-box" style="border-color:rgba(239,68,68,0.55);background:rgba(69,10,10,0.35);">
        <h3 style="color:#fca5a5;">⚠️ ${t(lang, 'dangerZone')}</h3>
        <p style="margin-bottom:8px;">${t(lang, 'resetProgressDesc')}</p>
        <button class="secondary-cta" id="btn-reset-all" style="border-color:#ef4444;color:#fecaca;background:rgba(153,27,27,0.55);">
          ${this.confirmReset ? t(lang, 'resetConfirmBtn') : `🗑 ${t(lang, 'resetProgressBtn')}`}
        </button>
      </div>

      <div style="margin-top:auto;display:flex;flex-direction:column;gap:9px;">
        <button class="secondary-cta" id="btn-settings-prologue">📜 ${t(lang, 'replayPrologue')}</button>
        <button class="tutorial-cta" id="btn-settings-tutorial">🎯 ${t(lang, 'replayTutorial')}</button>
        <div class="studio-credit">${t(lang, 'craftedBy')}</div>
      </div>
    `;

    this.root.appendChild(wrapper);

    wrapper.querySelector('#btn-close-settings')?.addEventListener('click', () => {
      sfx.playUiClick();
      this.confirmReset = false;
      this.showSettingsModal = false;
      this.render();
    });
    wrapper.querySelector('#lang-en')?.addEventListener('click', () => {
      this.game.setLanguage('en');
    });
    wrapper.querySelector('#lang-nl')?.addEventListener('click', () => {
      this.game.setLanguage('nl');
    });
    wrapper.querySelector('#toggle-sfx')?.addEventListener('click', () => {
      this.game.toggleMute();
    });
    wrapper.querySelector('#toggle-story')?.addEventListener('click', () => {
      this.game.toggleShowStory();
    });
    wrapper.querySelector('#btn-reenable-tuts')?.addEventListener('click', () => {
      this.game.resetTutorials();
    });
    wrapper.querySelector('#btn-settings-adfree')?.addEventListener('click', () => {
      sfx.playUiClick();
      this.showSettingsModal = false;
      this.showRemoveAdsModal = true;
      this.render();
    });
    wrapper.querySelector('#btn-reset-all')?.addEventListener('click', () => {
      if (!this.confirmReset) {
        sfx.playUiClick();
        this.confirmReset = true;
        this.render();
      } else {
        this.confirmReset = false;
        this.showSettingsModal = false;
        this.game.resetAllProgress();
      }
    });
    wrapper.querySelector('#btn-settings-prologue')?.addEventListener('click', () => {
      this.showSettingsModal = false;
      this.game.openStory(getPrologueForVictories(meta.victories));
    });
    wrapper.querySelector('#btn-settings-tutorial')?.addEventListener('click', () => {
      this.showSettingsModal = false;
      this.game.startTutorial();
    });
  }

  // =========================================================
  // STORY / DIALOGUE CUT-IN OVERLAY
  // =========================================================

  private appendStoryOverlay(): void {
    const seq = this.game.run.activeStory;
    if (!seq) return;
    const lang = this.lang();
    const idx = Math.min(this.game.run.storyLineIndex, seq.lines.length - 1);
    const line = seq.lines[idx];
    const isLast = idx >= seq.lines.length - 1;

    const dots = seq.lines
      .map((_, i) => `<span class="story-dot ${i === idx ? 'active' : ''}"></span>`)
      .join('');

    const overlay = document.createElement('div');
    overlay.className = 'story-backdrop';
    overlay.innerHTML = `
      <div class="story-box" style="border-color:${line.accentColor};">
        <div class="story-chapter">${seq.title[lang]}</div>
        <div class="story-speaker-row">
          <div class="story-portrait" style="border-color:${line.accentColor};">${line.portraitIcon}</div>
          <div class="story-speaker-name" style="color:${line.accentColor};">${line.speakerName[lang]}</div>
        </div>
        <div class="story-text">${line.text[lang]}</div>
        <div class="story-footer">
          <div class="story-dots">${dots}</div>
          <div class="hud-actions">
            <button class="mini-btn" id="btn-story-skip">${t(lang, 'skip')}</button>
            <button class="buy-btn select-btn" id="btn-story-next">
              ${isLast ? `${t(lang, 'continue')} ▶` : `${t(lang, 'next')} →`}
            </button>
          </div>
        </div>
      </div>
    `;

    this.root.appendChild(overlay);

    overlay.querySelector('#btn-story-skip')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.game.skipStory();
    });
    overlay.querySelector('#btn-story-next')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.game.advanceStory();
    });
    overlay.addEventListener('click', () => {
      this.game.advanceStory();
    });
  }

  // =========================================================
  // FORGE & PALETTE — 100% PURE UNLOCKS (NO STAT UPGRADES!)
  // =========================================================

  private renderForgeScreen(): void {
    const lang = this.lang();
    const { meta } = this.game;

    const renderRelicItem = (raw: SkillDef) => {
      const r = this.locSkill(raw);
      const unlocked = meta.unlockedRelics.includes(r.id);
      const reqAch = r.requiredAchievement ? getAchievementById(r.requiredAchievement) : undefined;
      const achDone = !reqAch || meta.achievements.includes(reqAch.id);
      return `
        <div class="shop-item" style="${!achDone ? 'opacity:0.75;border-style:dashed;' : ''}">
          <div class="shop-info">
            <div class="s-name" style="color:${achDone ? '#fde08d' : '#94a3b8'};">
              ${achDone ? r.icon : '🔒'} ${r.name}
            </div>
            <div class="s-desc">
              ${
                achDone
                  ? r.description
                  : `<span style="color:#f0abfc;">${t(lang, 'shopLockedByAch')} <b>${reqAch!.title[lang]}</b> — ${reqAch!.hint[lang]}</span>`
              }
            </div>
          </div>
          ${
            !achDone
              ? `<button class="buy-btn" disabled>🔒</button>`
              : unlocked
              ? `<button class="buy-btn equipped" disabled>${t(lang, 'inPool')}</button>`
              : `<button class="buy-btn" data-buy-relic="${r.id}" ${
                  meta.cogs < (r.unlockCost ?? 0) ? 'disabled' : ''
                }>⚙ ${r.unlockCost}</button>`
          }
        </div>
      `;
    };

    const act3Beaten = meta.victories >= 1;
    const lilUnlocked = meta.unlockedHeroes.includes('lil');
    const peaUnlocked = meta.peaUnlocked;

    const charUnlocksHtml = `
      <div class="shop-section-title">🦊 ${t(lang, 'unlockHeroesSection')}</div>
      <div class="shop-item" style="${!act3Beaten ? 'opacity:0.7;border-style:dashed;' : 'border-color:#fb923c;'}">
        <div class="shop-info">
          <div class="s-name" style="color:#fdba74;">🦊 ${t(lang, 'lilTitle')}</div>
          <div class="s-desc">${!act3Beaten ? `🔒 ${t(lang, 'lockedBeatAct3')}` : t(lang, 'lilCardDesc')}</div>
        </div>
        ${
          lilUnlocked
            ? `<button class="buy-btn equipped" disabled>${t(lang, 'inPool')}</button>`
            : !act3Beaten
            ? `<button class="buy-btn" disabled>🔒</button>`
            : `<button class="buy-btn" id="btn-buy-lil" ${meta.cogs < CHARACTER_UNLOCK_COSTS.lil ? 'disabled' : ''}>⚙ ${CHARACTER_UNLOCK_COSTS.lil}</button>`
        }
      </div>
      <div class="shop-item" style="${!act3Beaten ? 'opacity:0.7;border-style:dashed;' : 'border-color:#4ade80;'}">
        <div class="shop-info">
          <div class="s-name" style="color:#86efac;">🥜 ${t(lang, 'peaTitle')}</div>
          <div class="s-desc">${!act3Beaten ? `🔒 ${t(lang, 'lockedBeatAct3')}` : t(lang, 'peaCardDesc')}</div>
        </div>
        ${
          peaUnlocked
            ? `<button class="buy-btn equipped" disabled>${t(lang, 'inPool')}</button>`
            : !act3Beaten
            ? `<button class="buy-btn" disabled>🔒</button>`
            : `<button class="buy-btn" id="btn-buy-pea" ${meta.cogs < CHARACTER_UNLOCK_COSTS.pea ? 'disabled' : ''}>⚙ ${CHARACTER_UNLOCK_COSTS.pea}</button>`
        }
      </div>
      <div class="shop-item" style="${!act3Beaten ? 'opacity:0.7;border-style:dashed;' : 'border-color:#c084fc;'}">
        <div class="shop-info">
          <div class="s-name" style="color:#e9d5ff;">∞ ${t(lang, 'endlessTitle')}</div>
          <div class="s-desc">${!act3Beaten ? `🔒 ${t(lang, 'lockedBeatAct3')}` : t(lang, 'endlessCardDesc')}</div>
        </div>
        ${
          meta.endlessUnlocked
            ? `<button class="buy-btn equipped" disabled>${t(lang, 'endlessUnlockedBadge')}</button>`
            : !act3Beaten
            ? `<button class="buy-btn" disabled>🔒</button>`
            : `<button class="buy-btn" id="btn-buy-endless" ${meta.cogs < CHARACTER_UNLOCK_COSTS.endless ? 'disabled' : ''}>⚙ ${CHARACTER_UNLOCK_COSTS.endless}</button>`
        }
      </div>
    `;

    let bodyHtml = '';
    if (this.forgeTab === 'forge') {
      const modsHtml = (Object.keys(ENGINE_MOD_CATALOG) as EngineModId[])
        .map((id) => {
          const mod = this.locEngineMod(id);
          const unlocked = meta.unlockedEngineMods.includes(id);
          const equipped = meta.selectedEngineMod === id;
          return `
            <div class="shop-item">
              <div class="shop-info">
                <div class="s-name">${mod.name} <span style="color:#38bdf8;font-size:10px;">• ${mod.tagline}</span></div>
                <div class="s-desc">${mod.description}</div>
              </div>
              ${
                equipped
                  ? `<button class="buy-btn equipped" disabled>${t(lang, 'equipped')}</button>`
                  : unlocked
                  ? `<button class="buy-btn select-btn" data-equip-mod="${id}">${t(lang, 'equip')}</button>`
                  : `<button class="buy-btn" data-buy-mod="${id}" ${
                      meta.cogs < mod.unlockCost ? 'disabled' : ''
                    }>⚙ ${mod.unlockCost}</button>`
              }
            </div>
          `;
        })
        .join('');

      const forgeRelics = SKILL_POOL.filter((s) => s.unlockCost && !s.requiredAchievement)
        .map(renderRelicItem)
        .join('');

      bodyHtml = `
        ${charUnlocksHtml}
        <div class="shop-section-title">${t(lang, 'harvEngineMods')}</div>
        ${modsHtml}
        <div class="shop-section-title">${t(lang, 'forgeRelicsSection')}</div>
        ${forgeRelics}
      `;
    } else {
      const pigmentsHtml = (Object.keys(PIGMENT_CATALOG) as PigmentType[])
        .map((id) => {
          const pig = this.locPigment(id);
          const unlocked = meta.unlockedPigments.includes(id);
          const equipped = meta.selectedStartingPigment === id;
          return `
            <div class="shop-item">
              <div class="shop-info">
                <div class="s-name" style="color:${pig.glow};">● ${pig.name} — ${pig.short}</div>
                <div class="s-desc">${pig.description}</div>
              </div>
              ${
                equipped
                  ? `<button class="buy-btn equipped" disabled>${t(lang, 'startBadge')}</button>`
                  : unlocked
                  ? `<button class="buy-btn select-btn" data-equip-pig="${id}">${t(lang, 'setStart')}</button>`
                  : `<button class="buy-btn" data-buy-pig="${id}" ${
                      meta.cogs < pig.unlockCost ? 'disabled' : ''
                    }>⚙ ${pig.unlockCost}</button>`
              }
            </div>
          `;
        })
        .join('');

      const achRelics = SKILL_POOL.filter((s) => s.unlockCost && s.requiredAchievement)
        .map(renderRelicItem)
        .join('');

      bodyHtml = `
        <div class="shop-section-title">${t(lang, 'aisPigments')}</div>
        ${pigmentsHtml}
        <div class="shop-section-title">${t(lang, 'achRelicsSection')}</div>
        <button class="mini-btn" id="btn-forge-ach" style="justify-content:center;padding:7px;border-color:#c084fc;color:#f0abfc;">${t(lang, 'viewAchHintsBtn')} (${meta.achievements.length}/${ACHIEVEMENTS.length})</button>
        ${achRelics}
      `;
    }

    this.root.innerHTML = `
      <div class="modal-screen">
        <div class="hud-row">
          <button class="mini-btn" id="btn-back">← ${t(lang, 'back')}</button>
          <span style="font-family:Georgia,serif;font-weight:900;color:#fde08d;font-size:15px;">${t(lang, 'forgeTitle')}</span>
          <span class="mini-btn cog-pill">⚙ ${meta.cogs}</span>
        </div>

        <div style="font-size:11px;color:#b5abc2;text-align:center;">${t(lang, 'forgeSubtitle')}</div>

        <div class="tab-row">
          <button class="tab-btn ${this.forgeTab === 'forge' ? 'active' : ''}" id="tab-forge">⚒ ${t(lang, 'tabForge')}</button>
          <button class="tab-btn ${this.forgeTab === 'palette' ? 'active' : ''}" id="tab-palette">🎨 ${t(lang, 'tabPalette')}</button>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${bodyHtml}
        </div>
      </div>
    `;

    this.root.querySelector('#btn-back')?.addEventListener('click', () =>
      this.game.openScreen('title')
    );
    this.root.querySelector('#btn-buy-lil')?.addEventListener('click', () => {
      this.game.unlockCharacter('lil');
    });
    this.root.querySelector('#btn-buy-pea')?.addEventListener('click', () => {
      this.game.unlockCharacter('pea');
    });
    this.root.querySelector('#btn-buy-endless')?.addEventListener('click', () => {
      this.game.unlockEndlessMode();
    });
    this.root.querySelector('#btn-forge-ach')?.addEventListener('click', () =>
      this.game.openAchievements()
    );
    this.root.querySelector('#tab-forge')?.addEventListener('click', () => {
      sfx.playUiClick();
      this.forgeTab = 'forge';
      this.render();
    });
    this.root.querySelector('#tab-palette')?.addEventListener('click', () => {
      sfx.playUiClick();
      this.forgeTab = 'palette';
      this.render();
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-buy-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.buyMod as EngineModId;
        const mod = ENGINE_MOD_CATALOG[id];
        if (meta.cogs >= mod.unlockCost && !meta.unlockedEngineMods.includes(id)) {
          meta.cogs -= mod.unlockCost;
          meta.unlockedEngineMods.push(id);
          meta.selectedEngineMod = id;
          saveMetaProgress(meta);
          sfx.playStageClear();
          this.render();
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-equip-mod]').forEach((btn) => {
      btn.addEventListener('click', () => {
        meta.selectedEngineMod = btn.dataset.equipMod as EngineModId;
        saveMetaProgress(meta);
        sfx.playUiClick();
        this.render();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-buy-pig]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.buyPig as PigmentType;
        const pig = PIGMENT_CATALOG[id];
        if (meta.cogs >= pig.unlockCost && !meta.unlockedPigments.includes(id)) {
          meta.cogs -= pig.unlockCost;
          meta.unlockedPigments.push(id);
          meta.selectedStartingPigment = id;
          saveMetaProgress(meta);
          sfx.playPigmentSplash(id);
          this.render();
        }
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-equip-pig]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.equipPig as PigmentType;
        meta.selectedStartingPigment = id;
        saveMetaProgress(meta);
        sfx.playPigmentSplash(id);
        this.render();
      });
    });

    this.root.querySelectorAll<HTMLButtonElement>('[data-buy-relic]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.buyRelic!;
        const relic = getSkillById(id);
        const achOk = !relic?.requiredAchievement || meta.achievements.includes(relic.requiredAchievement);
        if (relic?.unlockCost && achOk && meta.cogs >= relic.unlockCost && !meta.unlockedRelics.includes(id)) {
          meta.cogs -= relic.unlockCost;
          meta.unlockedRelics.push(id);
          saveMetaProgress(meta);
          sfx.playStageClear();
          this.render();
        }
      });
    });
  }

  // =========================================================
  // ACHIEVEMENTS & RELIC UNLOCK HINTS SCREEN
  // =========================================================

  private renderAchievementsScreen(): void {
    const lang = this.lang();
    const { meta } = this.game;

    const renderGroup = (category: 'story' | 'trick') =>
      ACHIEVEMENTS.filter((a) => a.category === category)
        .map((a) => {
          const done = meta.achievements.includes(a.id);
          const rawRelic = getSkillById(a.unlocksRelicId);
          const locRelic = rawRelic ? this.locSkill(rawRelic) : null;
          const ownedInShop = rawRelic ? meta.unlockedRelics.includes(rawRelic.id) : false;
          return `
            <div class="slate-box" style="border-color:${done ? '#34d399' : 'rgba(148,163,184,0.35)'};background:${
            done ? 'rgba(6,78,59,0.28)' : 'var(--slate-card)'
          };">
              <div class="hud-row">
                <span style="font-weight:900;font-size:13px;color:${done ? '#86efac' : '#fde08d'};">
                  ${a.icon} ${a.title[lang]}
                </span>
                <span class="badge ${done ? 'rare' : 'common'}" style="${
            done ? 'background:#059669;color:#ecfdf5;' : ''
          }">
                  ${done ? `✓ ${t(lang, 'achUnlockedBadge')}` : `🔒 ${t(lang, 'achLockedBadge')}`}
                </span>
              </div>
              <p style="margin-top:4px;color:#e2e8f0;">
                <b>${t(lang, 'achHintPrefix')}</b> ${a.hint[lang]}
              </p>
              ${
                locRelic
                  ? `<p style="margin-top:4px;color:#fcd34d;font-weight:700;">
                      ${t(lang, 'achUnlocksPrefix')} ${locRelic.icon} ${locRelic.name} ${
                      ownedInShop ? `(${t(lang, 'inPool')})` : done ? `(⚙ ${locRelic.unlockCost})` : ''
                    }
                    </p>`
                  : ''
              }
            </div>
          `;
        })
        .join('');

    this.root.innerHTML = `
      <div class="modal-screen">
        <div class="hud-row">
          <button class="mini-btn" id="btn-ach-back">← ${t(lang, 'back')}</button>
          <span style="font-family:Georgia,serif;font-weight:900;color:#fde08d;font-size:14px;">🏆 ${t(lang, 'achScreenTitle')}</span>
          <span class="mini-btn cog-pill">${meta.achievements.length}/${ACHIEVEMENTS.length}</span>
        </div>

        <div class="shop-section-title">📖 ${t(lang, 'achStorySection')}</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${renderGroup('story')}
        </div>

        <div class="shop-section-title">🎯 ${t(lang, 'achTrickSection')}</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${renderGroup('trick')}
        </div>

        <button class="secondary-cta" id="btn-ach-forge" style="margin-top:6px;">
          ⚒ ${t(lang, 'forgePaletteBtn')} (⚙ ${meta.cogs})
        </button>
      </div>
    `;

    this.root.querySelector('#btn-ach-back')?.addEventListener('click', () =>
      this.game.closeAchievements()
    );
    this.root.querySelector('#btn-ach-forge')?.addEventListener('click', () => {
      this.forgeTab = 'palette';
      this.game.openScreen('forge');
    });
  }

  // =========================================================
  // IN-BATTLE HUD + TUTORIAL COACH + INSPECT + DECK
  // =========================================================

  private renderBattleHUD(): void {
    const lang = this.lang();
    const { run, meta, currentStage } = this.game;
    const ais = this.game.getHero('ais');
    const lil = this.game.getHero('lil');
    const hpPct = Math.max(0, Math.min(100, (run.partyHp / run.partyMaxHp) * 100));
    const totalSkills = Object.values(run.skills).reduce((a, b) => a + b, 0);

    const nlStage = lang === 'nl' && !run.tutorial.active ? STAGE_NL[currentStage.stageIndex] : undefined;
    const baseStageLabel = run.tutorial.active
      ? t(lang, 'tutTitle')
      : nlStage?.stageLabel ?? currentStage.stageLabel;
    const stageLabel =
      !run.tutorial.active && run.worldMode === 'endless'
        ? `∞ E${run.actIndex + 1} • ${baseStageLabel}`
        : baseStageLabel;

    const inspected = run.inspectedEnemyId
      ? this.game.enemies.find((e) => e.id === run.inspectedEnemyId && e.active)
      : null;

    // Context-aware bottom bar: Ais Pigments OR Lil Feral Stances!
    const activeHero = this.game.getHero(run.selectedHero);
    const showLilStances = activeHero?.heroId === 'lil' || (!ais && Boolean(lil));
    let subBarPills = '';
    if (showLilStances && lil) {
      const stances: Array<{ id: LilStance; label: string; col: string }> = [
        { id: 'pounce', label: t(lang, 'lilStancePounce'), col: '#f59e0b' },
        { id: 'foxfire', label: t(lang, 'lilStanceFoxfire'), col: '#fb923c' },
        { id: 'howl', label: t(lang, 'lilStanceHowl'), col: '#f472b6' },
      ];
      subBarPills = stances
        .map((st) => {
          const isAct = lil.lilStance === st.id;
          return `
            <button class="pig-btn ${isAct ? 'active' : ''}" data-lil-stance="${st.id}"
              style="${isAct ? `border-color:${st.col};box-shadow:0 0 10px ${st.col}55;` : ''}">
              ${st.label}
            </button>
          `;
        })
        .join('');
    } else if (ais) {
      subBarPills = meta.unlockedPigments
        .map((pid) => {
          const info = this.locPigment(pid);
          const isActive = ais.activePigment === pid;
          return `
            <button class="pig-btn ${isActive ? 'active' : ''}" data-pig="${pid}"
              style="${isActive ? `border-color:${info.color};box-shadow:0 0 10px ${info.color}55;` : ''}">
              <span class="pig-dot" style="background:${info.color};"></span>
              ${info.name}
            </button>
          `;
        })
        .join('');
    } else {
      subBarPills = this.game.isPeaActive()
        ? `<span class="mini-btn" style="border-color:#4ade80;color:#bbf7d0;">${t(lang, 'peaActivePill')} ×${this.game.peas.length}</span>`
        : '';
    }

    const resReady = run.resonanceCharge >= run.resonanceMaxCharge;
    const phaseText =
      run.phase === 'exit_select'
        ? `🚪 ${t(lang, 'exitPhaseHintPenalty', { dmg: this.game.getExitGateMissDamage() })}`
        : run.phase === 'aim'
        ? resReady
          ? t(lang, 'cueResonanceReady')
          : this.game.isPeaActive() && run.turnNumber === 1
          ? t(lang, 'cuePeaTip')
          : t(lang, 'cueChargeResonance', { cur: run.resonanceCharge, max: run.resonanceMaxCharge })
        : run.phase === 'launch'
        ? run.comboCount > 1
          ? `🔥 ${run.comboCount}× COMBO! (${run.turnDamageDealt} DMG)`
          : t(lang, 'chaosMotion')
        : run.phase === 'enemy_turn'
        ? `⚠ ${t(lang, 'enemyTurn')}`
        : `✦ ${t(lang, 'stageCleared')}`;

    // Dynamic 2-Hero switcher cards (supports Harv, Ais, or Lil in any pairing!)
    const duoButtonsHtml = this.game.heroes
      .map((hero) => {
        const isLocked = run.lockedHero === hero.heroId;
        const isSel = run.selectedHero === hero.heroId;
        const isTag = !isLocked && run.lastLaunchedHero !== null && run.lastLaunchedHero !== hero.heroId;
        const styleClass = hero.heroId === 'ais' ? 'ais' : 'harv';
        const avatarBg = hero.heroId === 'harv' ? '#b45309' : hero.heroId === 'lil' ? '#c2410c' : '#312e81';
        const avatarBorder =
          hero.heroId === 'harv'
            ? '#fbbf24'
            : hero.heroId === 'lil'
            ? '#fb923c'
            : PIGMENT_CATALOG[hero.activePigment].color;
        const avatarIcon = hero.heroId === 'harv' ? '🏍' : hero.heroId === 'lil' ? '🦊' : '🎨';
        const subText =
          hero.heroId === 'harv'
            ? hero.coatedPigment
              ? t(lang, 'harvTires', { pigment: this.locPigment(hero.coatedPigment).name })
              : t(lang, 'harvShort')
            : hero.heroId === 'lil'
            ? t(lang, 'lilShort')
            : this.locPigment(hero.activePigment).short;

        return `
          <button class="hero-card-btn ${styleClass} ${isSel ? 'selected' : ''} ${isLocked ? 'locked' : ''}" data-switch-hero="${hero.heroId}">
            ${
              isLocked
                ? `<span class="locked-chip">🔒 ${t(lang, 'restingBadge')}</span>`
                : isTag
                ? `<span class="tag-bonus-chip">${t(lang, 'relayBadge')}</span>`
                : ''
            }
            <div class="hero-avatar" style="background:${avatarBg};border:2px solid ${avatarBorder};">${avatarIcon}</div>
            <div class="hero-meta">
              <span class="h-name">${hero.name.toUpperCase()}</span>
              <span class="h-sub">${subText}</span>
            </div>
          </button>
        `;
      })
      .join('');

    let inspectHtml = '';
    if (inspected) {
      const eLoc = lang === 'nl' && ENEMY_NL[inspected.archetype] ? ENEMY_NL[inspected.archetype] : null;
      const enemyName = eLoc
        ? inspected.isElite && !inspected.isBoss
          ? `Elite ${eLoc.name}`
          : eLoc.name
        : inspected.name;
      const enemyLore = eLoc ? eLoc.lore : inspected.lore;
      const intentDesc = getLocalizedIntentDescription(inspected, lang);

      inspectHtml = `
        <div class="inspect-card">
          <div class="inspect-head">
            <span class="inspect-name">
              ${inspected.isBoss ? '👑 ' : inspected.isElite ? '✦ ' : ''}${enemyName}
              ${inspected.affix ? `<span class="badge rare" style="margin-left:4px;">${inspected.affix.toUpperCase()}</span>` : ''}
            </span>
            <button class="mini-btn" id="btn-close-inspect">✕</button>
          </div>
          <div class="inspect-stats">
            <span style="color:#fca5a5;">❤ ${inspected.hp}/${inspected.maxHp}</span>
            ${inspected.armor > 0 ? `<span style="color:#7dd3fc;">🛡 ${inspected.armor} ${t(lang, 'armorLabel')}</span>` : ''}
            ${
              inspected.pigment
                ? `<span style="color:${PIGMENT_CATALOG[inspected.pigment].glow};">🎨 ${this.locPigment(inspected.pigment).name} ×${inspected.pigmentStacks}</span>`
                : ''
            }
          </div>
          <div class="inspect-intent"><b>${t(lang, 'nextIntent')}</b> ${intentDesc}</div>
          <div class="inspect-lore">${enemyLore}</div>
        </div>
      `;
    }

    // Tutorial Coaching Card (tappable to hide so full arena is unobstructed!)
    const tutStepNum = Math.min(4, run.tutorial.step) + 1;
    let tutorialHtml = '';
    if (run.tutorial.active && !run.tutorial.stepCompleted && !inspected && !run.tutorial.coachHidden) {
      tutorialHtml = `
        <button class="tutorial-coach" id="btn-tut-coach" type="button">
          <div class="tutorial-coach-head">
            <span class="tutorial-coach-title">🎯 ${t(lang, `tutStep${tutStepNum}Title`)}</span>
            <span class="tutorial-coach-close">${t(lang, 'tutTapToHide')}</span>
          </div>
          <div class="tutorial-coach-desc">${t(lang, `tutStep${tutStepNum}Desc`)}</div>
        </button>
      `;
    }

    const tutorialCompleteHtml =
      run.tutorial.active && run.tutorial.stepCompleted
        ? `
          <div class="modal-screen translucent" style="z-index:22;justify-content:center;text-align:center;">
            <div class="title-kicker">🎯 ${t(lang, 'tutTitle')}</div>
            <div class="title-logo" style="font-size:30px;">${t(lang, 'tutCompleteTitle')}</div>
            <div class="slate-box">
              <p style="font-size:12.5px;color:#f8f2e4;">${t(lang, 'tutCompleteDesc')}</p>
              ${
                run.cogsEarnedThisRun > 0
                  ? `<p style="margin-top:8px;color:#fcd34d;font-weight:800;">⚙ ${t(lang, 'tutReward')}</p>`
                  : ''
              }
            </div>
            <div style="display:flex;flex-direction:column;gap:9px;margin-top:10px;">
              <button class="primary-cta" id="btn-tut-start-real">⚔ ${t(lang, 'tutStartReal')}</button>
              <button class="secondary-cta" id="btn-tut-home">${t(lang, 'returnTitle')}</button>
            </div>
          </div>
        `
        : '';

    const bannerHtml =
      run.bannerText && !run.tutorial.active
        ? `
        <div class="stage-banner">
          <div class="b-title">${run.bannerText}</div>
          ${run.bannerSubtext ? `<div class="b-sub">${run.bannerSubtext}</div>` : ''}
        </div>
      `
        : '';

    const deckModalHtml = this.showDeckModal
      ? `
        <div class="modal-screen translucent" style="z-index:20;">
          <div class="hud-row">
            <span style="font-family:Georgia,serif;font-weight:900;color:#fde08d;font-size:16px;">${t(lang, 'activeBuild')} (${totalSkills})</span>
            <button class="mini-btn" id="btn-close-deck">✕ ${t(lang, 'close')}</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;flex:1;overflow-y:auto;">
            ${
              totalSkills === 0
                ? `<div class="slate-box"><p>${t(lang, 'noSkillsYet')}</p></div>`
                : Object.entries(run.skills)
                    .map(([id, stacks]) => {
                      const raw = getSkillById(id);
                      if (!raw) return '';
                      const def = this.locSkill(raw);
                      return `
                        <div class="skill-card ${def.rarity}" style="cursor:default;">
                          <div class="skill-top">
                            <span class="skill-title">${def.icon} ${def.name} <span style="color:#fde08d;">×${stacks}</span></span>
                            <span class="badge ${def.rarity}">${tRarity(lang, def.rarity)}</span>
                          </div>
                          <div class="skill-desc">${def.description}</div>
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button class="secondary-cta" id="btn-save-title">💾 ${t(lang, 'saveAndTitle')}</button>
            <button class="mini-btn" id="btn-abandon" style="justify-content:center;padding:9px;border-color:#ef4444;color:#fca5a5;">
              ${this.confirmAbandon ? t(lang, 'abandonConfirmBtn') : `🗑 ${t(lang, 'abandonRunFull')}`}
            </button>
          </div>
        </div>
      `
      : '';

    const stageClearHtml =
      run.phase === 'stage_clear' && run.stageClearSummary && !run.tutorial.active
        ? `
          <div class="stage-clear-overlay">
            <div class="stage-clear-card">
              <div class="title-kicker">${
                run.stageClearSummary.isSecretBoss ? `🌌 ${t(lang, 'secretClearedTitle')}` : `✦ ${t(lang, 'stageClearHeading')}`
              }</div>
              <div style="font-size:16px;font-weight:900;color:#fde08d;">
                +🪙 ${run.stageClearSummary.goldGained} &nbsp;•&nbsp; +⚙ ${run.stageClearSummary.cogsGained}
              </div>
              ${
                run.stageClearSummary.underPar
                  ? `<div style="font-size:11.5px;color:#4ade80;font-weight:800;">⚡ Par Bonus (${run.stageClearSummary.turns}/${run.stageClearSummary.par})!</div>`
                  : ''
              }
              <div style="font-size:10.5px;color:#b5abc2;">
                ❤ ${run.partyHp}/${run.partyMaxHp} • ${t(lang, 'zeroHealNote')}
              </div>
              <button class="primary-cta" id="btn-stage-clear-next">▶ ${t(lang, 'continueToRewards')}</button>
            </div>
          </div>
        `
        : '';

    this.root.innerHTML = `
      <div class="hud-top">
        <div class="hud-row">
          <div class="stage-pill">
            <span>${stageLabel}</span>
            <span class="turn-tag">${
              run.tutorial.active
                ? `T${run.turnNumber}`
                : `T${run.turnNumber}/${currentStage.parTurns} • A${run.ascension}`
            }</span>
          </div>
          <div class="hud-actions">
            ${
              run.tutorial.active
                ? `${
                    run.tutorial.coachHidden && !run.tutorial.stepCompleted
                      ? `<button class="mini-btn" id="btn-show-tut-tip" style="border-color:#38bdf8;color:#bae6fd;">${t(lang, 'tutShowTipBtn', { step: tutStepNum })}</button>`
                      : ''
                  }<button class="mini-btn" id="btn-skip-tut" style="border-color:#fbbf24;color:#fde08d;">${t(lang, 'tutSkipBtn')}</button><button class="mini-btn" id="btn-exit-tut">✕</button>`
                : `<span class="mini-btn cog-pill">🪙 ${run.gold}</span><span class="mini-btn" style="color:#cbd5e1;">⚙ ${meta.cogs}</span><button class="mini-btn" id="btn-map">🗺️</button><button class="mini-btn" id="btn-mid-ach">🏆</button><button class="mini-btn" id="btn-deck">📜 ${totalSkills}</button>`
            }
            <button class="mini-btn" id="btn-settings">⚙️</button>
          </div>
        </div>
        <div class="hud-row">
          <div class="hp-bar-wrap">
            <div class="hp-bar-fill" style="width:${hpPct}%;"></div>
            <div class="hp-bar-text">❤ ${run.partyHp} / ${run.partyMaxHp}</div>
          </div>
          ${run.hasChromaticKey ? `<span class="mini-btn" style="border-color:#e879f9;color:#f0abfc;">🔑</span>` : ''}
          ${run.partyShield > 0 ? `<span class="shield-badge">🛡 ${run.partyShield}</span>` : ''}
        </div>
      </div>

      ${bannerHtml}
      ${tutorialHtml}
      ${inspectHtml}
      ${stageClearHtml}
      ${deckModalHtml}
      ${tutorialCompleteHtml}

      <div class="hud-bottom">
        <div class="hero-switch-row">
          ${duoButtonsHtml}
        </div>

        <div class="pigment-bar">
          <div class="pigment-pills">${subBarPills}</div>
          <div class="phase-hint">${phaseText}</div>
        </div>
      </div>
    `;

    this.root.querySelectorAll<HTMLButtonElement>('[data-switch-hero]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.selectHero(btn.dataset.switchHero as HeroId);
      });
    });
    this.root.querySelectorAll<HTMLButtonElement>('[data-lil-stance]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.setLilStance(btn.dataset.lilStance as LilStance);
      });
    });
    this.root.querySelector('#btn-tut-coach')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.game.setTutorialCoachHidden(true);
    });
    this.root.querySelector('#btn-show-tut-tip')?.addEventListener('click', () => {
      this.game.setTutorialCoachHidden(false);
    });
    this.root.querySelector('#btn-skip-tut')?.addEventListener('click', () => {
      this.game.skipInteractiveTutorial();
    });
    this.root.querySelector('#btn-settings')?.addEventListener('click', () => {
      sfx.playUiClick();
      this.showSettingsModal = true;
      this.render();
    });
    this.root.querySelector('#btn-exit-tut')?.addEventListener('click', () =>
      this.game.openScreen('title')
    );
    this.root.querySelector('#btn-tut-start-real')?.addEventListener('click', () =>
      this.game.startNewRun()
    );
    this.root.querySelector('#btn-tut-home')?.addEventListener('click', () =>
      this.game.openScreen('title')
    );
    this.root.querySelector('#btn-deck')?.addEventListener('click', () => {
      sfx.playUiClick();
      this.showDeckModal = true;
      this.render();
    });
    this.root.querySelector('#btn-map')?.addEventListener('click', () => {
      this.game.openWorldMap();
    });
    this.root.querySelector('#btn-mid-ach')?.addEventListener('click', () => {
      this.game.openAchievements();
    });
    this.root.querySelector('#btn-stage-clear-next')?.addEventListener('click', () => {
      this.game.proceedFromStageClear();
    });
    this.root.querySelector('#btn-close-deck')?.addEventListener('click', () => {
      sfx.playUiClick();
      this.confirmAbandon = false;
      this.showDeckModal = false;
      this.render();
    });
    this.root.querySelector('#btn-save-title')?.addEventListener('click', () => {
      this.confirmAbandon = false;
      this.showDeckModal = false;
      this.game.openScreen('title');
    });
    this.root.querySelector('#btn-abandon')?.addEventListener('click', () => {
      if (!this.confirmAbandon) {
        sfx.playUiClick();
        this.confirmAbandon = true;
        this.render();
      } else {
        this.confirmAbandon = false;
        this.showDeckModal = false;
        this.game.abandonSavedRun();
      }
    });
    this.root.querySelector('#btn-close-inspect')?.addEventListener('click', () =>
      this.game.clearInspectedEnemy()
    );
    this.root.querySelectorAll<HTMLButtonElement>('[data-pig]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.selectAisPigment(btn.dataset.pig as PigmentType);
      });
    });
  }

  // =========================================================
  // WORLD MAP GRAPH SCREEN (PEGLIN / SLAY-THE-SPIRE STYLE)
  // =========================================================

  private renderWorldMapScreen(): void {
    const lang = this.lang();
    const { run, meta } = this.game;
    const map = run.worldMap;
    if (!map) return;

    const currentNode = getMapNode(map, map.currentNodeId);
    const reachableIds = new Set(currentNode && currentNode.cleared ? currentNode.nextIds : []);
    const isFreshActEntry = Boolean(run.awaitingActStart);

    const biomeTitles: Record<string, Record<Language, string>> = {
      turnpike: { en: 'The Cobblestone Turnpike', nl: 'De Kasseien-Tolweg' },
      bazaar: { en: 'The Rune-Slate Bazaar', nl: 'De Rune-Lei Bazaar' },
      foundry: { en: 'The Sunken Foundry', nl: 'De Verzonken Gieterij' },
      citadel: { en: 'Citadel of the Iron Crown', nl: 'Citadel van de IJzeren Kroon' },
      scriptorium: { en: 'The Astral Scriptorium', nl: 'Het Astraal Scriptorium' },
      hell_freeway: { en: 'The Brimstone Freeway', nl: 'De Zwavel-Snelweg' },
      hell_maze: { en: 'The Obsidian Toll-Maze', nl: 'Het Obsidiaan Tol-Doolhof' },
      hell_furnace: { en: 'Furnace of Nine Gears', nl: 'Oven van Negen Tandwielen' },
      hell_throne: { en: 'Throne of Brimstone', nl: 'Troon van Zwavel' },
    };

    const maxRow = Math.max(...map.nodes.map((n) => n.row), 1);
    const rowToY = (row: number) => 86 - (row / maxRow) * 74;

    // Build SVG connector lines
    const linesSvg = map.nodes
      .flatMap((node) =>
        node.nextIds.map((nid) => {
          const target = getMapNode(map, nid);
          if (!target) return '';
          const isHighlight =
            node.id === map.currentNodeId && (reachableIds.has(nid) || !node.cleared);
          const isVisitedPath = node.cleared && target.visited;
          const stroke = isHighlight
            ? '#fde047'
            : isVisitedPath
            ? '#38bdf8'
            : 'rgba(148, 163, 184, 0.35)';
          const width = isHighlight ? 3.2 : 2;
          const dash = isHighlight ? '6 4' : isVisitedPath ? 'none' : '4 5';
          return `<line x1="${node.xRatio * 100}%" y1="${rowToY(node.row)}%" x2="${target.xRatio * 100}%" y2="${rowToY(target.row)}%" stroke="${stroke}" stroke-width="${width}" stroke-dasharray="${dash}" />`;
        })
      )
      .join('');

    const nodesHtml = map.nodes
      .map((node) => {
        const metaInfo = NODE_META[node.type];
        const isCurrent = node.id === map.currentNodeId;
        const isReachable = reachableIds.has(node.id);
        const label = lang === 'nl' ? metaInfo.labelNl : metaInfo.labelEn;
        return `
          <div class="map-node-dot ${node.type === 'boss' ? 'boss' : ''} ${
          node.cleared && !isCurrent ? 'cleared' : ''
        } ${isCurrent ? 'current' : ''} ${isReachable ? 'reachable' : ''}"
            style="left:${node.xRatio * 100}%;top:${rowToY(node.row)}%;border-color:${metaInfo.color};">
            <span>${node.cleared && !isCurrent ? '✓' : metaInfo.icon}</span>
            <span class="map-node-label" style="${isCurrent ? 'color:#fde047;' : ''}">
              ${isCurrent ? t(lang, 'mapCurrent') : label}
            </span>
          </div>
        `;
      })
      .join('');

    const actBadge =
      run.worldMode === 'endless'
        ? `∞ ${t(lang, 'endlessActLabel', { num: run.actIndex + 1 })}`
        : run.worldMode === 'hell'
        ? run.actIndex >= 3
          ? t(lang, 'hellAct4Label')
          : `🔥 ${t(lang, 'hellActLabel', { num: run.actIndex + 1 })}`
        : run.actIndex >= 3
        ? `🌌 ${t(lang, 'secretActLabel')}`
        : t(lang, 'actLabel', { num: run.actIndex + 1 });

    this.root.innerHTML = `
      <div class="modal-screen">
        <div class="hud-row">
          <span class="stage-pill">${actBadge}</span>
          <span style="font-family:Georgia,serif;font-weight:900;color:#fde08d;font-size:14px;">${t(lang, 'worldMapTitle')}</span>
          <span class="mini-btn cog-pill">⚙ ${meta.cogs}</span>
        </div>

        <div style="text-align:center;">
          <div style="font-family:Georgia,serif;font-size:17px;font-weight:900;color:#f8f2e4;">
            ${biomeTitles[map.biome]?.[lang] ?? map.biome}
          </div>
          <div style="font-size:11px;color:#b5abc2;margin-top:2px;">${t(lang, 'mapLegend')}</div>
        </div>

        <div class="map-scroll-wrap">
          <div class="map-canvas-tall" style="height:${maxRow >= 6 ? 620 : 420}px;">
            <svg class="map-svg" xmlns="http://www.w3.org/2000/svg">${linesSvg}</svg>
            ${nodesHtml}
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${
            isFreshActEntry
              ? `<button class="primary-cta" id="btn-start-act">${
                  run.worldMode === 'endless'
                    ? `∞ ${t(lang, 'mapNextAct', { num: run.actIndex + 1 })}`
                    : run.actIndex >= 3
                    ? run.worldMode === 'hell'
                      ? t(lang, 'enterHellAct4')
                      : t(lang, 'enterSecretAct')
                    : `⚔ ${t(lang, 'mapNextAct', { num: run.actIndex + 1 })}`
                }</button>`
              : `<button class="secondary-cta" id="btn-close-map">← ${t(lang, 'mapClose')}</button>`
          }
        </div>
      </div>
    `;

    this.root.querySelector('#btn-start-act')?.addEventListener('click', () =>
      this.game.startNextActFromMap()
    );
    this.root.querySelector('#btn-close-map')?.addEventListener('click', () =>
      this.game.closeWorldMap()
    );
  }

  // =========================================================
  // RANDOM TECH-IEVAL WORLD EVENT SCREEN
  // =========================================================

  private renderEventScreen(): void {
    const lang = this.lang();
    const { run } = this.game;
    const ev = run.activeEvent;
    if (!ev) return;

    const choicesHtml = ev.choices
      .map((c) => {
        const cantAfford = Boolean(c.costCogs && run.gold < c.costCogs);
        return `
          <button class="event-choice-btn" data-event-choice="${c.id}" ${cantAfford ? 'disabled' : ''}>
            <span class="ec-title">${c.label[lang]} ${
          cantAfford ? `<span style="color:#f87171;font-size:11px;">(${t(lang, 'eventNeedGold', { cost: c.costCogs! })})</span>` : ''
        }</span>
            <span class="ec-hint">${c.hint[lang]}</span>
          </button>
        `;
      })
      .join('');

    this.root.innerHTML = `
      <div class="modal-screen">
        <div class="hud-row">
          <span class="stage-pill">❓ ${t(lang, 'eventKicker')}</span>
          <div class="hud-actions">
            <span class="mini-btn cog-pill">🪙 ${run.gold}</span>
            <span class="mini-btn">❤ ${run.partyHp}/${run.partyMaxHp}</span>
            <button class="mini-btn" id="btn-ev-ach">🏆</button>
          </div>
        </div>

        <div class="slate-box" style="text-align:center;padding:16px 14px;">
          <div style="font-size:40px;margin-bottom:6px;">${ev.icon}</div>
          <h3 style="font-family:Georgia,serif;font-size:18px;margin-bottom:8px;">${ev.title[lang]}</h3>
          <p style="font-size:12.5px;color:#e2e8f0;line-height:1.48;">${ev.body[lang]}</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:9px;margin-top:4px;">
          ${
            run.eventResultText
              ? `
                <div class="event-result-box">${run.eventResultText}</div>
                <button class="primary-cta" id="btn-event-done">🚪 ${t(lang, 'eventContinue')}</button>
              `
              : choicesHtml
          }
        </div>
      </div>
    `;

    this.root.querySelectorAll<HTMLButtonElement>('[data-event-choice]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.chooseEventOption(btn.dataset.eventChoice!);
      });
    });
    this.root.querySelector('#btn-event-done')?.addEventListener('click', () =>
      this.game.finishEventToExit()
    );
    this.root.querySelector('#btn-ev-ach')?.addEventListener('click', () =>
      this.game.openAchievements()
    );
  }

  // =========================================================
  // MID-RUN WANDERING TINKER SHOP (USES GOLD CROWNS 🪙)
  // =========================================================

  private renderShopScreen(): void {
    const lang = this.lang();
    const { run } = this.game;
    const healAmt = Math.round(run.partyMaxHp * 0.4);

    const offersHtml = run.shopOffers
      .map((offer) => {
        const cantAfford = run.gold < offer.price;
        if (offer.kind === 'relic' && offer.skillId) {
          const raw = getSkillById(offer.skillId);
          if (!raw) return '';
          const skill = this.locSkill(raw);
          const owned = run.skills[skill.id] ?? 0;
          const delta = getSkillUpgradePreview(skill.id, owned, lang);
          return `
            <div class="shop-item" style="${offer.bought ? 'opacity:0.45;' : ''}">
              <div class="shop-info">
                <div class="s-name">${skill.icon} ${skill.name} ${
            owned > 0 ? `<span style="color:#86efac;font-size:11px;">(Lv ${owned}→${owned + 1})</span>` : ''
          }</div>
                <div class="s-desc">${skill.description}</div>
                ${delta ? `<div class="upgrade-delta-pill">${t(lang, 'upgradeDeltaPrefix')} ${delta}</div>` : ''}
              </div>
              <button class="buy-btn ${offer.bought ? 'equipped' : ''}" data-shop-offer="${offer.id}" ${
            offer.bought || cantAfford ? 'disabled' : ''
          }>
                ${offer.bought ? t(lang, 'soldOut') : `🪙 ${offer.price}`}
              </button>
            </div>
          `;
        }
        const title = offer.kind === 'heal' ? `🩹 ${t(lang, 'shopHealTitle')}` : `⚒️ ${t(lang, 'shopUpgradeTitle')}`;
        const desc =
          offer.kind === 'heal'
            ? t(lang, 'shopHealDesc', { heal: healAmt })
            : t(lang, 'shopUpgradeDesc');
        return `
          <div class="shop-item" style="${offer.bought ? 'opacity:0.45;' : ''}">
            <div class="shop-info">
              <div class="s-name">${title}</div>
              <div class="s-desc">${desc}</div>
            </div>
            <button class="buy-btn ${offer.bought ? 'equipped' : ''}" data-shop-offer="${offer.id}" ${
          offer.bought || cantAfford ? 'disabled' : ''
        }>
              ${offer.bought ? t(lang, 'soldOut') : `🪙 ${offer.price}`}
            </button>
          </div>
        `;
      })
      .join('');

    this.root.innerHTML = `
      <div class="modal-screen">
        <div class="hud-row">
          <span class="stage-pill">🏪 ${t(lang, 'shopKicker')}</span>
          <div class="hud-actions">
            <span class="mini-btn cog-pill">🪙 ${run.gold}</span>
            <span class="mini-btn">❤ ${run.partyHp}/${run.partyMaxHp}</span>
            <button class="mini-btn" id="btn-shop-ach">🏆</button>
          </div>
        </div>

        <div class="slate-box" style="text-align:center;padding:12px;">
          <h3 style="font-family:Georgia,serif;font-size:17px;">${t(lang, 'shopTitle')}</h3>
          <p style="margin-top:4px;">${t(lang, 'shopDesc')}</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:9px;flex:1;">
          ${offersHtml}
        </div>

        <button class="primary-cta" id="btn-leave-shop">🚪 ${t(lang, 'shopLeave')}</button>
      </div>
    `;

    this.root.querySelectorAll<HTMLButtonElement>('[data-shop-offer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.buyShopOffer(btn.dataset.shopOffer!);
      });
    });
    this.root.querySelector('#btn-leave-shop')?.addEventListener('click', () =>
      this.game.leaveShop()
    );
    this.root.querySelector('#btn-shop-ach')?.addEventListener('click', () =>
      this.game.openAchievements()
    );
  }

  // =========================================================
  // ROADSIDE REPAIR PIT (REST CAMP)
  // =========================================================

  private renderRestScreen(): void {
    const lang = this.lang();
    const { run } = this.game;
    const restRatio = getAscensionMultipliers(run.ascension).restHealRatio;
    const healPct = Math.round(restRatio * 100);
    const healAmt = Math.round(run.partyMaxHp * restRatio);

    this.root.innerHTML = `
      <div class="modal-screen">
        <div class="hud-row">
          <span class="stage-pill">⛺ ${t(lang, 'restKicker')}</span>
          <div class="hud-actions">
            <span class="mini-btn cog-pill">🪙 ${run.gold}</span>
            <span class="mini-btn">❤ ${run.partyHp}/${run.partyMaxHp}</span>
          </div>
        </div>

        <div class="slate-box" style="text-align:center;padding:16px 14px;">
          <div style="font-size:40px;margin-bottom:6px;">⛺</div>
          <h3 style="font-family:Georgia,serif;font-size:19px;margin-bottom:8px;">${t(lang, 'restTitle')}</h3>
          <p style="font-size:12.5px;color:#e2e8f0;line-height:1.45;">${t(lang, 'restDesc')}</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;margin-top:4px;">
          ${
            run.eventResultText
              ? `
                <div class="event-result-box">${run.eventResultText}</div>
                <button class="primary-cta" id="btn-rest-done">🚪 ${t(lang, 'eventContinue')}</button>
              `
              : `
                <button class="event-choice-btn" data-rest="heal">
                  <span class="ec-title">🔧 ${t(lang, 'restHealTitle')}</span>
                  <span class="ec-hint">${t(lang, 'restHealDesc', { pct: healPct, heal: healAmt })}</span>
                </button>
                <button class="event-choice-btn" data-rest="upgrade">
                  <span class="ec-title">⚒️ ${t(lang, 'restUpgradeTitle')}</span>
                  <span class="ec-hint">${t(lang, 'restUpgradeDesc')}</span>
                </button>
                <button class="event-choice-btn" data-rest="scavenge">
                  <span class="ec-title">🧲 ${t(lang, 'restScavengeTitle')}</span>
                  <span class="ec-hint">${t(lang, 'restScavengeDesc')}</span>
                </button>
              `
          }
        </div>
      </div>
    `;

    this.root.querySelectorAll<HTMLButtonElement>('[data-rest]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.chooseRestAction(btn.dataset.rest as 'heal' | 'upgrade' | 'scavenge');
      });
    });
    this.root.querySelector('#btn-rest-done')?.addEventListener('click', () =>
      this.game.finishEventToExit()
    );
  }

  // =========================================================
  // AETHER VAULT (TREASURE NODE)
  // =========================================================

  private renderTreasureScreen(): void {
    const lang = this.lang();
    const { run } = this.game;

    this.root.innerHTML = `
      <div class="modal-screen" style="justify-content:center;text-align:center;">
        <div class="title-kicker">💎 ${t(lang, 'vaultKicker')}</div>
        <div style="font-size:54px;margin:8px 0;">💎</div>
        <div class="title-logo" style="font-size:28px;">${t(lang, 'vaultTitle')}</div>
        <div class="slate-box" style="margin:8px 0;">
          <p style="font-size:13px;color:#f8f2e4;">${t(lang, 'vaultDesc')}</p>
          <p style="margin-top:10px;font-size:15px;font-weight:900;color:#fcd34d;">
            +🪙 ${run.treasureGoldAwarded} &nbsp;•&nbsp; +⚙ ${run.treasureCogsAwarded}
          </p>
        </div>
        <button class="primary-cta" id="btn-claim-vault">✦ ${t(lang, 'vaultClaim')}</button>
      </div>
    `;

    this.root.querySelector('#btn-claim-vault')?.addEventListener('click', () =>
      this.game.claimTreasureDraft()
    );
  }

  // =========================================================
  // 1-OF-3 SKILL / RELIC DRAFT MODAL
  // =========================================================

  private renderDraftScreen(): void {
    const lang = this.lang();
    const { run } = this.game;

    const cardsHtml = run.draftChoices
      .map((raw) => {
        const skill = this.locSkill(raw);
        const owned = run.skills[skill.id] ?? 0;
        const delta = getSkillUpgradePreview(skill.id, owned, lang);
        return `
          <button class="skill-card ${skill.rarity}" data-skill="${skill.id}">
            <div class="skill-top">
              <span class="skill-title">
                <span>${skill.icon}</span>
                <span>${skill.name}</span>
                ${owned > 0 ? `<span style="color:#86efac;font-size:11px;">(Lv ${owned} → ${owned + 1})</span>` : ''}
              </span>
              <div class="skill-badges">
                <span class="badge tag">${skill.tag}</span>
                <span class="badge ${skill.rarity}">${tRarity(lang, skill.rarity)}</span>
              </div>
            </div>
            <div class="skill-desc">${skill.description}</div>
            ${delta ? `<div class="upgrade-delta-pill">${t(lang, 'upgradeDeltaPrefix')} ${delta}</div>` : ''}
            <div class="skill-flavor">${skill.flavor}</div>
          </button>
        `;
      })
      .join('');

    this.root.innerHTML = `
      <div class="modal-screen translucent">
        <div class="draft-header">
          <div class="title-kicker">${
            this.game.currentStage.isBoss ? `👑 ${t(lang, 'bossSpoils')}` : `✦ ${t(lang, 'encounterSpoils')}`
          }</div>
          <h2>${t(lang, 'draftHeading')}</h2>
          <p>${t(lang, 'draftSub', { hp: run.partyHp, maxHp: run.partyMaxHp })}</p>
        </div>

        <div class="draft-list">
          ${
            run.draftChoices.length > 0
              ? cardsHtml
              : `
                <div class="slate-box" style="text-align:center;border-color:#fde047;padding:18px 14px;">
                  <div style="font-size:34px;margin-bottom:6px;">👑</div>
                  <h3 style="font-size:17px;">${t(lang, 'draftMaxedTitle')}</h3>
                  <p style="margin-top:6px;font-size:12px;color:#e2e8f0;">${t(lang, 'draftMaxedDesc')}</p>
                </div>
                <button class="primary-cta" id="btn-draft-skip">✦ ${t(lang, 'draftMaxedClaim')}</button>
              `
          }
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${
            run.draftChoices.length > 0 && run.rerollsLeft > 0
              ? `<button class="secondary-cta" id="btn-reroll">🎲 ${t(lang, 'rerollDraft', { left: run.rerollsLeft })}</button>`
              : ''
          }
          ${
            run.draftChoices.length > 0 && !run.adDraftRerollUsedThisDraft
              ? `<button class="tutorial-cta" id="btn-ad-reroll">${
                  monetization.isAdFree() ? t(lang, 'adFreeRerollBtn') : t(lang, 'adRerollBtn')
                }</button>`
              : ''
          }
        </div>
      </div>
    `;

    this.root.querySelectorAll<HTMLButtonElement>('[data-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.pickDraftSkill(btn.dataset.skill!);
      });
    });

    this.root.querySelector('#btn-draft-skip')?.addEventListener('click', () =>
      this.game.skipEmptyDraft()
    );

    this.root.querySelector('#btn-reroll')?.addEventListener('click', () =>
      this.game.rerollDraft()
    );
    this.root.querySelector('#btn-ad-reroll')?.addEventListener('click', () => {
      void this.game.adRerollDraft();
    });
  }

  // =========================================================
  // VICTORY & DEFEAT SUMMARY
  // =========================================================

  private renderEndScreen(victory: boolean): void {
    const lang = this.lang();
    const { run, meta } = this.game;
    const totalSkills = Object.values(run.skills).reduce((a, b) => a + b, 0);
    const nlStage = lang === 'nl' ? STAGE_NL[this.game.currentStage.stageIndex] : undefined;
    const stageLabel = nlStage?.stageLabel ?? this.game.currentStage.stageLabel;
    const stageTitle = nlStage?.title ?? this.game.currentStage.title;
    const isTrueWin = victory && run.secretActEntered;
    const isDevilWin = victory && run.worldMode === 'hell' && run.actIndex >= 3;
    const epilogue = victory
      ? getVictoryEpilogue(meta.victories, isTrueWin, run.worldMode, isDevilWin)[lang]
      : null;

    const squadNames = this.game.heroes.map((h) => h.name).join(' & ');

    this.root.innerHTML = `
      <div class="modal-screen" style="justify-content:center;text-align:center;">
        <div class="title-kicker">${
          isDevilWin
            ? `😈 ${t(lang, 'finalEndingKicker')}`
            : isTrueWin
            ? `🌌 ${t(lang, 'trueVictoryKicker')}`
            : victory
            ? `👑 ${t(lang, 'victoryKicker')}`
            : `⚙ ${t(lang, 'defeatKicker')}`
        }</div>
        <div class="title-logo" style="font-size:32px;">${
          isDevilWin
            ? t(lang, 'finalEndingTitle')
            : isTrueWin
            ? t(lang, 'trueVictoryTitle')
            : victory
            ? t(lang, 'victoryTitle')
            : t(lang, 'defeatTitle')
        }</div>
        <div class="title-tagline">
          ${
            victory
              ? t(lang, 'victorySub', { squad: squadNames || 'Harv & Ais', stage: stageTitle, asc: run.ascension })
              : t(lang, 'defeatSub', { stage: stageLabel, title: stageTitle, reason: run.endReason ?? '' })
          }
        </div>

        ${
          epilogue
            ? `
              <div class="slate-box" style="text-align:left;border-color:#e879f9;background:rgba(46,16,74,0.45);">
                <h3 style="color:#f0abfc;">📜 ${epilogue.title}</h3>
                <p style="color:#f8f2e4;font-size:11.5px;line-height:1.45;">${epilogue.body}</p>
              </div>
            `
            : ''
        }

        <div class="slate-box" style="text-align:left;margin:6px 0;">
          <h3>${t(lang, 'ledgerTitle')}</h3>
          ${
            run.worldMode === 'endless'
              ? `
                <p style="color:#e9d5ff;">${t(lang, 'endlessActReached')}: <b>∞ Act ${run.actIndex + 1}</b> (${stageTitle})</p>
                <p>${t(lang, 'endlessEncountersCleared')}: <b>${run.endlessEncountersCleared}</b></p>
                <p style="color:#c084fc;">${t(lang, 'endlessBestRecordLabel')}: <b>Act ${Math.max(1, meta.bestEndlessAct)} • ${meta.bestEndlessEncounters}</b></p>
              `
              : `<p>${t(lang, 'stageReached')}: <b>${stageLabel} — ${stageTitle}</b></p>`
          }
          <p>${t(lang, 'ascTier')}: <b>Ascension ${run.ascension}</b> ${
            victory && run.unlockedNextAscension ? `<span style="color:#4ade80;">${t(lang, 'nextAscUnlocked')}</span>` : ''
          }</p>
          <p>${t(lang, 'skillsDrafted')}: <b>${totalSkills}</b></p>
          <p style="color:#fcd34d;margin-top:4px;font-weight:800;">${t(lang, 'cogsBanked', { run: run.cogsEarnedThisRun, total: meta.cogs })}</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${
            !victory && !run.reviveUsedThisRun && !run.adDoubleCogsClaimed
              ? `<button class="tutorial-cta" id="btn-ad-revive" style="border-color:#4ade80;color:#bbf7d0;">${
                  monetization.isAdFree() ? t(lang, 'adFreeReviveBtn') : t(lang, 'adReviveBtn')
                }</button>`
              : ''
          }
          ${
            run.cogsEarnedThisRun > 0 && !run.adDoubleCogsClaimed
              ? `<button class="secondary-cta" id="btn-ad-double" style="border-color:#fde047;color:#fef08a;">${
                  monetization.isAdFree()
                    ? t(lang, 'adFreeDoubleCogsBtn', { bonus: run.cogsEarnedThisRun })
                    : t(lang, 'adDoubleCogsBtn', { bonus: run.cogsEarnedThisRun })
                }</button>`
              : run.adDoubleCogsClaimed
              ? `<div style="font-size:11.5px;font-weight:800;color:#4ade80;">${t(lang, 'adCogsDoubledBadge')}</div>`
              : ''
          }
          <button class="primary-cta" id="btn-again">⚔ ${t(lang, 'rideAgain')}</button>
          <button class="secondary-cta" id="btn-forge">⚒ ${t(lang, 'visitForge')} (⚙ ${meta.cogs})</button>
          <button class="mini-btn" id="btn-title" style="justify-content:center;padding:9px;">${t(lang, 'returnTitle')}</button>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-ad-revive')?.addEventListener('click', () => {
      void this.game.adReviveParty();
    });
    this.root.querySelector('#btn-ad-double')?.addEventListener('click', () => {
      void this.game.adDoubleEndCogs();
    });
    this.root.querySelector('#btn-again')?.addEventListener('click', () => {
      void this.game.startNewRunAfterEnd();
    });
    this.root.querySelector('#btn-forge')?.addEventListener('click', () =>
      this.game.openScreen('forge')
    );
    this.root.querySelector('#btn-title')?.addEventListener('click', () => {
      void this.game.returnToTitleAfterEnd();
    });
  }
}
