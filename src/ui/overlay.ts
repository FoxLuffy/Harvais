import { sfx } from '../audio/sfx';
import type { HarvaisGame } from '../game/gameState';
import {
  ASCENSION_MODIFIERS,
  ENGINE_MOD_CATALOG,
  getUpgradeCost,
  getUpgradeLevel,
  META_UPGRADES,
  PIGMENT_CATALOG,
  saveMetaProgress,
} from '../game/meta';
import { getSkillById, SKILL_POOL } from '../game/skills';
import type { EngineModId, PigmentType } from '../game/types';

export class UIOverlay {
  private root: HTMLElement;
  private game: HarvaisGame;
  private forgeTab: 'forge' | 'palette' = 'forge';
  private showDeckModal = false;

  constructor(root: HTMLElement, game: HarvaisGame) {
    this.root = root;
    this.game = game;
    this.game.subscribe(() => this.render());
    this.render();
  }

  public render(): void {
    const screen = this.game.run.screen;

    if (screen === 'title') {
      this.renderTitleScreen();
    } else if (screen === 'forge') {
      this.renderForgeScreen();
    } else if (screen === 'playing') {
      this.renderBattleHUD();
    } else if (screen === 'draft') {
      this.renderDraftScreen();
    } else if (screen === 'victory' || screen === 'defeat') {
      this.renderEndScreen(screen === 'victory');
    }
  }

  // =========================================================
  // TITLE SCREEN & ASCENSION SELECTOR
  // =========================================================

  private renderTitleScreen(): void {
    const { meta } = this.game;
    const asc = ASCENSION_MODIFIERS[meta.selectedAscension] ?? ASCENSION_MODIFIERS[0];
    const mod = ENGINE_MOD_CATALOG[meta.selectedEngineMod];
    const pig = PIGMENT_CATALOG[meta.selectedStartingPigment];

    this.root.innerHTML = `
      <div class="modal-screen">
        <div class="hud-row">
          <span class="mini-btn cog-pill">⚙ ${meta.cogs} Aether-Cogs</span>
          <button class="mini-btn" id="btn-mute">${meta.muted ? '🔇 Muted' : '🔊 SFX On'}</button>
        </div>

        <div class="title-crest">
          <div class="title-kicker">A Tech-ieval Slingshot Roguelike</div>
          <div class="title-logo">HARVAIS</div>
          <div class="title-tagline">
            Dual-hero billiard physics, volatile pigments &amp; game-breaking synergies.<br/>
            Drag anywhere to slingshot. Collide heroes for <b>Resonance Combos</b>!
          </div>
        </div>

        <div class="duo-grid">
          <div class="slate-box">
            <h3>🏍️ Harv — Piston Paladin</h3>
            <p>Heavy Iron-Steed, velocity-scaled knockback &amp; <b>Scorched Exhaust</b>. Hit Ais to billiard-launch her at 1.4× with a shockwave!</p>
            <p style="margin-top:5px;color:#fcd34d;font-weight:700;">Engine: ${mod.name}</p>
          </div>
          <div class="slate-box">
            <h3>🎨 Ais — Chromamancer</h3>
            <p>High-speed ricochets &amp; <b>Volatile Pigments</b>. Hit Harv to coat his tires in paint &amp; surge his momentum!</p>
            <p style="margin-top:5px;color:${pig.glow};font-weight:700;">Start Pigment: ${pig.name}</p>
          </div>
        </div>

        <div class="slate-box asc-box">
          <div class="asc-controls">
            <button class="asc-btn" id="asc-prev" ${meta.selectedAscension <= 0 ? 'disabled' : ''}>−</button>
            <div style="text-align:center;flex:1;">
              <div style="font-size:12.5px;font-weight:900;color:#fde08d;">${asc.title}</div>
              <div style="font-size:10.5px;color:#b5abc2;margin-top:2px;">${asc.effect}</div>
            </div>
            <button class="asc-btn" id="asc-next" ${meta.selectedAscension >= meta.highestAscensionUnlocked ? 'disabled' : ''}>+</button>
          </div>
          <div style="text-align:center;font-size:10px;color:#94a3b8;">
            Unlocked: Ascension 0–${meta.highestAscensionUnlocked} • Victories: ${meta.victories}
          </div>
        </div>

        <div style="margin-top:auto;display:flex;flex-direction:column;gap:9px;">
          <button class="primary-cta" id="btn-play">⚔ LAUNCH EXPEDITION</button>
          <button class="secondary-cta" id="btn-forge">⚒ THE FORGE &amp; PALETTE (⚙ ${meta.cogs})</button>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-mute')?.addEventListener('click', () => this.game.toggleMute());
    this.root.querySelector('#asc-prev')?.addEventListener('click', () =>
      this.game.setAscension(meta.selectedAscension - 1)
    );
    this.root.querySelector('#asc-next')?.addEventListener('click', () =>
      this.game.setAscension(meta.selectedAscension + 1)
    );
    this.root.querySelector('#btn-play')?.addEventListener('click', () => this.game.startNewRun());
    this.root.querySelector('#btn-forge')?.addEventListener('click', () =>
      this.game.openScreen('forge')
    );
  }

  // =========================================================
  // FORGE & PALETTE METAPROGRESSION HUB
  // =========================================================

  private renderForgeScreen(): void {
    const { meta } = this.game;

    const upgradesHtml = META_UPGRADES.filter((u) => u.category === this.forgeTab)
      .map((u) => {
        const lvl = getUpgradeLevel(meta, u.id);
        const maxed = lvl >= u.maxLevel;
        const cost = getUpgradeCost(u, lvl);
        return `
          <div class="shop-item">
            <div class="shop-info">
              <div class="s-name">${u.name} <span style="color:#fcd34d;">(${lvl}/${u.maxLevel})</span></div>
              <div class="s-desc">${u.description}</div>
            </div>
            <button class="buy-btn ${maxed ? 'equipped' : ''}" data-upgrade="${u.id}" ${
          maxed || meta.cogs < cost ? 'disabled' : ''
        }>
              ${maxed ? 'MAXED' : `⚙ ${cost}`}
            </button>
          </div>
        `;
      })
      .join('');

    let specialtyHtml = '';
    if (this.forgeTab === 'forge') {
      const modsHtml = (Object.keys(ENGINE_MOD_CATALOG) as EngineModId[])
        .map((id) => {
          const mod = ENGINE_MOD_CATALOG[id];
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
                  ? `<button class="buy-btn equipped" disabled>EQUIPPED</button>`
                  : unlocked
                  ? `<button class="buy-btn select-btn" data-equip-mod="${id}">EQUIP</button>`
                  : `<button class="buy-btn" data-buy-mod="${id}" ${
                      meta.cogs < mod.unlockCost ? 'disabled' : ''
                    }>⚙ ${mod.unlockCost}</button>`
              }
            </div>
          `;
        })
        .join('');
      specialtyHtml = `<div class="shop-section-title">Harv’s Iron-Steed Engine Mods</div>${modsHtml}`;
    } else {
      const pigmentsHtml = (Object.keys(PIGMENT_CATALOG) as PigmentType[])
        .map((id) => {
          const pig = PIGMENT_CATALOG[id];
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
                  ? `<button class="buy-btn equipped" disabled>START</button>`
                  : unlocked
                  ? `<button class="buy-btn select-btn" data-equip-pig="${id}">SET START</button>`
                  : `<button class="buy-btn" data-buy-pig="${id}" ${
                      meta.cogs < pig.unlockCost ? 'disabled' : ''
                    }>⚙ ${pig.unlockCost}</button>`
              }
            </div>
          `;
        })
        .join('');

      const relicsHtml = SKILL_POOL.filter((s) => s.unlockCost)
        .map((r) => {
          const unlocked = meta.unlockedRelics.includes(r.id);
          return `
            <div class="shop-item">
              <div class="shop-info">
                <div class="s-name" style="color:#fde08d;">${r.icon} ${r.name}</div>
                <div class="s-desc">${r.description}</div>
              </div>
              ${
                unlocked
                  ? `<button class="buy-btn equipped" disabled>IN POOL</button>`
                  : `<button class="buy-btn" data-buy-relic="${r.id}" ${
                      meta.cogs < (r.unlockCost ?? 0) ? 'disabled' : ''
                    }>⚙ ${r.unlockCost}</button>`
              }
            </div>
          `;
        })
        .join('');

      specialtyHtml = `
        <div class="shop-section-title">Ais’s Volatile Pigments</div>${pigmentsHtml}
        <div class="shop-section-title">Unlockable Legendary Relics</div>${relicsHtml}
      `;
    }

    this.root.innerHTML = `
      <div class="modal-screen">
        <div class="hud-row">
          <button class="mini-btn" id="btn-back">← Back</button>
          <span style="font-family:Georgia,serif;font-weight:900;color:#fde08d;font-size:15px;">FORGE &amp; PALETTE</span>
          <span class="mini-btn cog-pill">⚙ ${meta.cogs}</span>
        </div>

        <div class="tab-row">
          <button class="tab-btn ${this.forgeTab === 'forge' ? 'active' : ''}" id="tab-forge">⚒ Harv’s Forge</button>
          <button class="tab-btn ${this.forgeTab === 'palette' ? 'active' : ''}" id="tab-palette">🎨 Ais’s Palette</button>
        </div>

        <div class="shop-section-title">Permanent Upgrades</div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          ${upgradesHtml}
          ${specialtyHtml}
        </div>
      </div>
    `;

    this.root.querySelector('#btn-back')?.addEventListener('click', () =>
      this.game.openScreen('title')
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

    // Purchase handlers
    this.root.querySelectorAll<HTMLButtonElement>('[data-upgrade]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.upgrade!;
        const def = META_UPGRADES.find((u) => u.id === id);
        if (!def) return;
        const lvl = getUpgradeLevel(meta, id);
        const cost = getUpgradeCost(def, lvl);
        if (lvl < def.maxLevel && meta.cogs >= cost) {
          meta.cogs -= cost;
          meta.upgrades[id] = lvl + 1;
          saveMetaProgress(meta);
          sfx.playStageClear();
          this.render();
        }
      });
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
        if (relic?.unlockCost && meta.cogs >= relic.unlockCost && !meta.unlockedRelics.includes(id)) {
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
  // IN-BATTLE HUD + INSPECT TOOLTIP + BUILD DECK MODAL
  // =========================================================

  private renderBattleHUD(): void {
    const { run, meta, currentStage } = this.game;
    const harv = this.game.getHero('harv');
    const ais = this.game.getHero('ais');
    const hpPct = Math.max(0, Math.min(100, (run.partyHp / run.partyMaxHp) * 100));
    const totalSkills = Object.values(run.skills).reduce((a, b) => a + b, 0);

    const harvTagReady = run.lastLaunchedHero === 'ais';
    const aisTagReady = run.lastLaunchedHero === 'harv';

    const inspected = run.inspectedEnemyId
      ? this.game.enemies.find((e) => e.id === run.inspectedEnemyId && e.active)
      : null;

    const pigmentButtons = meta.unlockedPigments
      .map((pid) => {
        const info = PIGMENT_CATALOG[pid];
        const isActive = ais?.activePigment === pid;
        return `
          <button class="pig-btn ${isActive ? 'active' : ''}" data-pig="${pid}"
            style="${isActive ? `border-color:${info.color};box-shadow:0 0 10px ${info.color}55;` : ''}">
            <span class="pig-dot" style="background:${info.color};"></span>
            ${info.name}
          </button>
        `;
      })
      .join('');

    const phaseText =
      run.phase === 'aim'
        ? 'Drag to aim • Tap foe to inspect'
        : run.phase === 'launch'
        ? run.comboCount > 1
          ? `🔥 ${run.comboCount}× COMBO! (${run.turnDamageDealt} DMG)`
          : 'CHAOS IN MOTION...'
        : run.phase === 'enemy_turn'
        ? '⚠ ENEMY TURN...'
        : '✦ STAGE CLEARED!';

    const inspectHtml = inspected
      ? `
        <div class="inspect-card">
          <div class="inspect-head">
            <span class="inspect-name">
              ${inspected.isBoss ? '👑 ' : inspected.isElite ? '✦ ' : ''}${inspected.name}
              ${inspected.affix ? `<span class="badge rare" style="margin-left:4px;">${inspected.affix.toUpperCase()}</span>` : ''}
            </span>
            <button class="mini-btn" id="btn-close-inspect">✕</button>
          </div>
          <div class="inspect-stats">
            <span style="color:#fca5a5;">❤ ${inspected.hp}/${inspected.maxHp}</span>
            ${inspected.armor > 0 ? `<span style="color:#7dd3fc;">🛡 ${inspected.armor} Armor</span>` : ''}
            ${
              inspected.pigment
                ? `<span style="color:${PIGMENT_CATALOG[inspected.pigment].glow};">🎨 ${PIGMENT_CATALOG[inspected.pigment].name} ×${inspected.pigmentStacks}</span>`
                : ''
            }
          </div>
          <div class="inspect-intent"><b>Next Intent:</b> ${inspected.intent.description}</div>
          <div class="inspect-lore">${inspected.lore}</div>
        </div>
      `
      : '';

    const bannerHtml = run.bannerText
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
            <span style="font-family:Georgia,serif;font-weight:900;color:#fde08d;font-size:16px;">ACTIVE BUILD (${totalSkills})</span>
            <button class="mini-btn" id="btn-close-deck">✕ Close</button>
          </div>
          <div style="display:flex;flex-direction:column;gap:8px;flex:1;overflow-y:auto;">
            ${
              totalSkills === 0
                ? `<div class="slate-box"><p>No skills drafted yet! Clear this arena to draft your first synergy.</p></div>`
                : Object.entries(run.skills)
                    .map(([id, stacks]) => {
                      const def = getSkillById(id);
                      if (!def) return '';
                      return `
                        <div class="skill-card ${def.rarity}" style="cursor:default;">
                          <div class="skill-top">
                            <span class="skill-title">${def.icon} ${def.name} <span style="color:#fde08d;">×${stacks}</span></span>
                            <span class="badge ${def.rarity}">${def.rarity.toUpperCase()}</span>
                          </div>
                          <div class="skill-desc">${def.description}</div>
                        </div>
                      `;
                    })
                    .join('')
            }
          </div>
          <button class="secondary-cta" id="btn-abandon">Retreat to Title (Keep Cogs)</button>
        </div>
      `
      : '';

    this.root.innerHTML = `
      <div class="hud-top">
        <div class="hud-row">
          <div class="stage-pill">
            <span>${currentStage.stageLabel}</span>
            <span class="turn-tag">T${run.turnNumber}/${currentStage.parTurns} • A${run.ascension}</span>
          </div>
          <div class="hud-actions">
            <span class="mini-btn cog-pill">⚙ ${meta.cogs}</span>
            <button class="mini-btn" id="btn-deck">📜 ${totalSkills}</button>
            <button class="mini-btn" id="btn-mute">${meta.muted ? '🔇' : '🔊'}</button>
          </div>
        </div>
        <div class="hud-row">
          <div class="hp-bar-wrap">
            <div class="hp-bar-fill" style="width:${hpPct}%;"></div>
            <div class="hp-bar-text">❤ ${run.partyHp} / ${run.partyMaxHp}</div>
          </div>
          ${run.partyShield > 0 ? `<span class="shield-badge">🛡 ${run.partyShield}</span>` : ''}
        </div>
      </div>

      ${bannerHtml}
      ${inspectHtml}
      ${deckModalHtml}

      <div class="hud-bottom">
        <div class="hero-switch-row">
          <button class="hero-card-btn harv ${run.selectedHero === 'harv' ? 'selected' : ''}" id="btn-harv">
            ${harvTagReady ? `<span class="tag-bonus-chip">TAG +25%</span>` : ''}
            <div class="hero-avatar" style="background:#b45309;border:2px solid #fbbf24;">🏍</div>
            <div class="hero-meta">
              <span class="h-name">HARV</span>
              <span class="h-sub">${
                harv?.coatedPigment
                  ? `Tires: ${PIGMENT_CATALOG[harv.coatedPigment].name}!`
                  : 'Heavy • Exhaust Trail'
              }</span>
            </div>
          </button>

          <button class="hero-card-btn ais ${run.selectedHero === 'ais' ? 'selected' : ''}" id="btn-ais">
            ${aisTagReady ? `<span class="tag-bonus-chip">TAG +25%</span>` : ''}
            <div class="hero-avatar" style="background:#312e81;border:2px solid ${
              ais ? PIGMENT_CATALOG[ais.activePigment].color : '#38bdf8'
            };">🎨</div>
            <div class="hero-meta">
              <span class="h-name">AIS</span>
              <span class="h-sub">${
                ais ? PIGMENT_CATALOG[ais.activePigment].short : 'Chromamancer'
              }</span>
            </div>
          </button>
        </div>

        <div class="pigment-bar">
          <div class="pigment-pills">${pigmentButtons}</div>
          <div class="phase-hint">${phaseText}</div>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-harv')?.addEventListener('click', () =>
      this.game.selectHero('harv')
    );
    this.root.querySelector('#btn-ais')?.addEventListener('click', () =>
      this.game.selectHero('ais')
    );
    this.root.querySelector('#btn-mute')?.addEventListener('click', () =>
      this.game.toggleMute()
    );
    this.root.querySelector('#btn-deck')?.addEventListener('click', () => {
      sfx.playUiClick();
      this.showDeckModal = true;
      this.render();
    });
    this.root.querySelector('#btn-close-deck')?.addEventListener('click', () => {
      sfx.playUiClick();
      this.showDeckModal = false;
      this.render();
    });
    this.root.querySelector('#btn-abandon')?.addEventListener('click', () => {
      this.showDeckModal = false;
      this.game.openScreen('title');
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
  // 1-OF-3 SKILL / RELIC DRAFT MODAL
  // =========================================================

  private renderDraftScreen(): void {
    const { run } = this.game;

    const cardsHtml = run.draftChoices
      .map((skill) => {
        const owned = run.skills[skill.id] ?? 0;
        return `
          <button class="skill-card ${skill.rarity}" data-skill="${skill.id}">
            <div class="skill-top">
              <span class="skill-title">
                <span>${skill.icon}</span>
                <span>${skill.name}</span>
                ${owned > 0 ? `<span style="color:#fde08d;font-size:11px;">(Lv ${owned} → ${owned + 1})</span>` : ''}
              </span>
              <div class="skill-badges">
                <span class="badge tag">${skill.tag}</span>
                <span class="badge ${skill.rarity}">${skill.rarity.toUpperCase()}</span>
              </div>
            </div>
            <div class="skill-desc">${skill.description}</div>
            <div class="skill-flavor">${skill.flavor}</div>
          </button>
        `;
      })
      .join('');

    this.root.innerHTML = `
      <div class="modal-screen translucent">
        <div class="draft-header">
          <div class="title-kicker">${this.game.currentStage.isBoss ? '👑 BOSS SPOILS' : '✦ ENCOUNTER SPOILS'}</div>
          <h2>Draft 1 of 3 Relics</h2>
          <p>Party HP: ❤ ${run.partyHp}/${run.partyMaxHp} • Stack synergies to break the game!</p>
        </div>

        <div class="draft-list">
          ${cardsHtml}
        </div>

        ${
          run.rerollsLeft > 0
            ? `<button class="secondary-cta" id="btn-reroll">🎲 Reroll Draft (${run.rerollsLeft} left)</button>`
            : ''
        }
      </div>
    `;

    this.root.querySelectorAll<HTMLButtonElement>('[data-skill]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.game.pickDraftSkill(btn.dataset.skill!);
      });
    });

    this.root.querySelector('#btn-reroll')?.addEventListener('click', () =>
      this.game.rerollDraft()
    );
  }

  // =========================================================
  // VICTORY & DEFEAT SUMMARY
  // =========================================================

  private renderEndScreen(victory: boolean): void {
    const { run, meta } = this.game;
    const totalSkills = Object.values(run.skills).reduce((a, b) => a + b, 0);

    this.root.innerHTML = `
      <div class="modal-screen" style="justify-content:center;text-align:center;">
        <div class="title-kicker">${victory ? '👑 THE IRON CROWN FALLS' : '⚙ IRON-STEED STALLED'}</div>
        <div class="title-logo" style="font-size:34px;">${victory ? 'VICTORY!' : 'DEFEATED'}</div>
        <div class="title-tagline">
          ${
            victory
              ? `Harv &amp; Ais shattered The Sovereign Engine on Ascension ${run.ascension}!`
              : `Stopped at ${this.game.currentStage.stageLabel} (${this.game.currentStage.title}). ${run.endReason ?? ''}`
          }
        </div>

        <div class="slate-box" style="text-align:left;margin:10px 0;">
          <h3>Expedition Ledger</h3>
          <p>Stage Reached: <b>${this.game.currentStage.stageLabel} — ${this.game.currentStage.title}</b></p>
          <p>Ascension Tier: <b>Ascension ${run.ascension}</b> ${
            victory && run.ascension < 10 ? `<span style="color:#4ade80;">(Next Ascension Unlocked!)</span>` : ''
          }</p>
          <p>Skills Drafted: <b>${totalSkills}</b></p>
          <p style="color:#fcd34d;margin-top:4px;font-weight:800;">Aether-Cogs Banked This Run: +${run.cogsEarnedThisRun} ⚙ (Total: ${meta.cogs} ⚙)</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:10px;">
          <button class="primary-cta" id="btn-again">⚔ RIDE AGAIN</button>
          <button class="secondary-cta" id="btn-forge">⚒ VISIT FORGE &amp; PALETTE (⚙ ${meta.cogs})</button>
          <button class="mini-btn" id="btn-title" style="justify-content:center;padding:9px;">Return to Title</button>
        </div>
      </div>
    `;

    this.root.querySelector('#btn-again')?.addEventListener('click', () => this.game.startNewRun());
    this.root.querySelector('#btn-forge')?.addEventListener('click', () =>
      this.game.openScreen('forge')
    );
    this.root.querySelector('#btn-title')?.addEventListener('click', () =>
      this.game.openScreen('title')
    );
  }
}
