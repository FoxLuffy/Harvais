import { ARENA_BOUNDS, CANVAS_HEIGHT, CANVAS_WIDTH } from '../engine/physics';
import { PIGMENT_CATALOG } from './meta';
import type {
  AfterimageEntity,
  ArenaObstacle,
  BiomeId,
  BonusCogOrb,
  EnemyEntity,
  ExhaustNode,
  ExitGate,
  FloatingText,
  FloorDecal,
  HeroEntity,
  HeroId,
  Language,
  LightningArc,
  PaintedWallSegment,
  Particle,
  PeaEntity,
  ShockwaveRing,
  TrajectoryResult,
  TurnPhase,
  Vec2,
} from './types';

export interface RenderContextData {
  time: number;
  biome: BiomeId;
  heroes: HeroEntity[];
  peas: PeaEntity[];
  selectedHeroId: HeroId;
  lockedHeroId: HeroId | null;
  tagTeamReady: boolean;
  resonanceCharge: number;
  resonanceMaxCharge: number;
  resonanceLabel: string;
  restingLabel: string;
  enemies: EnemyEntity[];
  afterimages: AfterimageEntity[];
  obstacles: ArenaObstacle[];
  exitGates: ExitGate[];
  bonusOrbs: BonusCogOrb[];
  language: Language;
  exhaustNodes: ExhaustNode[];
  paintedWalls: PaintedWallSegment[];
  particles: Particle[];
  lightningArcs: LightningArc[];
  shockwaves: ShockwaveRing[];
  floatingTexts: FloatingText[];
  inspectedEnemyId: string | null;
  shakeX: number;
  shakeY: number;
  aiming: {
    active: boolean;
    hero: HeroEntity | null;
    pullRatio: number;
    dirX: number;
    dirY: number;
    anchorX: number;
    anchorY: number;
    currentX: number;
    currentY: number;
    trajectory: TrajectoryResult | null;
  };
  phase: TurnPhase;
  comboCount: number;
  turnDamageDealt: number;
}

export class ArenaRenderer {
  private decalCanvas: HTMLCanvasElement;
  private decalCtx: CanvasRenderingContext2D;

  constructor() {
    this.decalCanvas = document.createElement('canvas');
    this.decalCanvas.width = CANVAS_WIDTH;
    this.decalCanvas.height = CANVAS_HEIGHT;
    const ctx = this.decalCanvas.getContext('2d');
    if (!ctx) throw new Error('Unable to create decal canvas context');
    this.decalCtx = ctx;
  }

  public clearDecals(): void {
    this.decalCtx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  public stampDecal(decal: FloorDecal): void {
    const ctx = this.decalCtx;
    ctx.save();
    // Clip to arena interior
    ctx.beginPath();
    ctx.rect(
      ARENA_BOUNDS.left + 2,
      ARENA_BOUNDS.top + 2,
      ARENA_BOUNDS.right - ARENA_BOUNDS.left - 4,
      ARENA_BOUNDS.bottom - ARENA_BOUNDS.top - 4
    );
    ctx.clip();

    if (decal.kind === 'skid' && decal.x2 !== undefined && decal.y2 !== undefined) {
      const dx = decal.x2 - decal.x;
      const dy = decal.y2 - decal.y;
      const len = Math.hypot(dx, dy) || 1;
      const px = (-dy / len) * 6;
      const py = (dx / len) * 6;

      ctx.strokeStyle = decal.color;
      ctx.globalAlpha = decal.alpha;
      ctx.lineWidth = decal.radius;
      ctx.lineCap = 'round';
      // Dual tire tracks!
      ctx.beginPath();
      ctx.moveTo(decal.x + px, decal.y + py);
      ctx.lineTo(decal.x2 + px, decal.y2 + py);
      ctx.moveTo(decal.x - px, decal.y - py);
      ctx.lineTo(decal.x2 - px, decal.y2 - py);
      ctx.stroke();
    } else if (decal.kind === 'scorch') {
      const grad = ctx.createRadialGradient(decal.x, decal.y, 1, decal.x, decal.y, decal.radius);
      grad.addColorStop(0, decal.color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = decal.alpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(decal.x, decal.y, decal.radius, 0, Math.PI * 2);
      ctx.fill();
    } else if (decal.kind === 'splatter') {
      // Organic multi-drop paint splatter
      ctx.fillStyle = decal.color;
      ctx.globalAlpha = decal.alpha;
      ctx.beginPath();
      ctx.arc(decal.x, decal.y, decal.radius * 0.72, 0, Math.PI * 2);
      ctx.fill();

      let s = decal.seed;
      const rand = () => {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
      };
      const drops = 5 + Math.floor(rand() * 5);
      for (let i = 0; i < drops; i++) {
        const ang = rand() * Math.PI * 2;
        const dist = decal.radius * (0.45 + rand() * 0.95);
        const r = decal.radius * (0.14 + rand() * 0.28);
        ctx.beginPath();
        ctx.arc(decal.x + Math.cos(ang) * dist, decal.y + Math.sin(ang) * dist, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  public render(ctx: CanvasRenderingContext2D, data: RenderContextData): void {
    ctx.save();
    ctx.translate(data.shakeX, data.shakeY);

    // 1. Background & Biome Arena Floor
    this.drawBiomeBackground(ctx, data.biome, data.time);

    // 2. Persistent Floor Decals (paint splatters & tire skid marks)
    ctx.drawImage(this.decalCanvas, 0, 0);

    // 3. Floor-level Obstacles (oil slicks, teleporters, laser moats)
    for (const obs of data.obstacles) {
      if (obs.kind === 'oil_slick' || obs.kind === 'teleporter' || obs.kind === 'laser_moat') {
        this.drawObstacle(ctx, obs, data.time);
      }
    }

    // 4. Harv's Scorched Exhaust Trail
    this.drawExhaustTrail(ctx, data.exhaustNodes, data.time);

    // 5. Painted Wall Segments
    this.drawPaintedWalls(ctx, data.paintedWalls, data.time);

    // 6. Enemy Telegraphed Intents (drawn under tokens for crisp Into-the-Breach readability)
    if (data.phase === 'aim' || data.phase === 'enemy_turn') {
      for (const enemy of data.enemies) {
        if (enemy.active) {
          this.drawEnemyTelegraph(ctx, enemy, data.time, enemy.id === data.inspectedEnemyId);
        }
      }
    }

    // 7. Solid Obstacles (barricades, prism pillars, swinging pendulums, Peglin exit pegs)
    for (const obs of data.obstacles) {
      if (
        obs.kind === 'bumper_rect' ||
        obs.kind === 'prism_pillar' ||
        obs.kind === 'pendulum' ||
        obs.kind === 'exit_peg'
      ) {
        this.drawObstacle(ctx, obs, data.time);
      }
    }

    // 7b. Bonus Aether-Cog Orbs during Peglin Exit Select
    if (data.bonusOrbs.length > 0) {
      this.drawBonusOrbs(ctx, data.bonusOrbs, data.time);
    }

    // 8. Trajectory Preview (when aiming)
    if (data.aiming.active && data.aiming.hero && data.aiming.trajectory) {
      this.drawAimPreview(ctx, data);
    }

    // 9. Chromatic Afterimages
    for (const img of data.afterimages) {
      if (img.active) this.drawAfterimage(ctx, img, data.time);
    }

    // 10. Enemies
    for (const enemy of data.enemies) {
      if (enemy.active) {
        const isTargeted = data.aiming.active && data.aiming.trajectory?.firstHitBodyId === enemy.id;
        this.drawEnemy(ctx, enemy, data.time, enemy.id === data.inspectedEnemyId, isTargeted);
      }
    }

    // 10b. Special Companion: Pea the Peanut (and any Twin-Shell Pod clones!)
    for (const pea of data.peas) {
      if (pea.active) {
        const isPeaTargeted =
          data.aiming.active &&
          data.aiming.trajectory?.firstHitKind === 'pea' &&
          data.aiming.trajectory.firstHitBodyId === pea.id;
        this.drawPeaCompanion(ctx, pea, data.time, isPeaTargeted);
      }
    }

    // 11. Heroes (Active Duo: Harv / Ais / Lil)
    for (const hero of data.heroes) {
      if (hero.active) {
        const isSelected = hero.heroId === data.selectedHeroId;
        const isLocked = hero.heroId === data.lockedHeroId;
        const isResonanceTarget =
          data.aiming.active &&
          data.aiming.trajectory?.firstHitKind === 'ally' &&
          data.aiming.trajectory.firstHitBodyId === hero.id;
        this.drawHero(
          ctx,
          hero,
          data.time,
          isSelected,
          isLocked,
          data.tagTeamReady && isSelected,
          isResonanceTarget,
          data.resonanceLabel,
          data.restingLabel,
          data.phase
        );
      }
    }

    // 12. Shockwave Rings, Lightning Arcs, Particles
    this.drawShockwaves(ctx, data.shockwaves);
    this.drawLightningArcs(ctx, data.lightningArcs);
    this.drawParticles(ctx, data.particles);

    // 13. Arena Tech-ieval Frame Border (with open top gates during exit_select!)
    this.drawArenaFrame(ctx, data.biome, data.exitGates);

    // 13b. Glowing Open Exit Gate Archways & Labels
    if (data.exitGates.length > 0) {
      this.drawExitGates(
        ctx,
        data.exitGates,
        data.time,
        data.language,
        data.aiming.active ? data.aiming.trajectory?.hitGateId ?? null : null
      );
    }

    // 14. Floating Damage Numbers & Combo Callouts
    this.drawFloatingTexts(ctx, data.floatingTexts);

    // 15. Live 60fps Canvas Combo Badge & Resonance Charge Meter during Battle
    if (data.phase === 'launch' && data.comboCount > 0) {
      this.drawLiveComboBadge(ctx, data.comboCount, data.turnDamageDealt, data.time);
    }
    if (data.phase === 'aim' || data.phase === 'launch') {
      this.drawResonanceMeter(
        ctx,
        data.resonanceCharge,
        data.resonanceMaxCharge,
        data.resonanceLabel,
        data.time
      );
    }

    ctx.restore();
  }

  private drawLiveComboBadge(
    ctx: CanvasRenderingContext2D,
    combo: number,
    totalDmg: number,
    time: number
  ): void {
    const pulse = 1 + Math.sin(time * 16) * 0.04;
    ctx.save();
    ctx.translate(ARENA_BOUNDS.right - 74, ARENA_BOUNDS.top + 34);
    ctx.scale(pulse, pulse);

    ctx.fillStyle = 'rgba(20, 14, 30, 0.88)';
    ctx.strokeStyle = combo >= 5 ? '#fde047' : '#f97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-58, -22, 116, 44, 10);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = combo >= 5 ? '#fde047' : '#fdba74';
    ctx.font = '900 16px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${combo}× COMBO`, 0, -6);

    ctx.fillStyle = '#f8f2e4';
    ctx.font = '800 10.5px system-ui, sans-serif';
    ctx.fillText(`${totalDmg} DMG`, 0, 11);
    ctx.restore();
  }

  private drawResonanceMeter(
    ctx: CanvasRenderingContext2D,
    charge: number,
    maxCharge: number,
    label: string,
    time: number
  ): void {
    const ready = charge >= maxCharge;
    ctx.save();
    ctx.translate(ARENA_BOUNDS.left + 72, ARENA_BOUNDS.top + 24);

    ctx.fillStyle = ready ? 'rgba(66, 32, 6, 0.92)' : 'rgba(16, 12, 26, 0.82)';
    ctx.strokeStyle = ready ? '#fde047' : 'rgba(148, 163, 184, 0.45)';
    ctx.lineWidth = ready ? 2.2 : 1.3;
    ctx.beginPath();
    ctx.roundRect(-62, -15, 124, 30, 9);
    ctx.fill();
    ctx.stroke();

    // Charge pips
    const pipW = 14;
    const gap = 5;
    const totalW = maxCharge * pipW + (maxCharge - 1) * gap;
    const startX = -totalW * 0.5;
    for (let i = 0; i < maxCharge; i++) {
      const filled = i < charge;
      ctx.fillStyle = filled
        ? ready
          ? `rgba(253, 224, 71, ${0.85 + Math.sin(time * 12) * 0.15})`
          : '#38bdf8'
        : 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      ctx.roundRect(startX + i * (pipW + gap), 3, pipW, 6, 3);
      ctx.fill();
    }

    ctx.fillStyle = ready ? '#fef08a' : '#cbd5e1';
    ctx.font = '900 9.5px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`⚡ ${label}`, 0, -5);

    ctx.restore();
  }

  private drawBiomeBackground(ctx: CanvasRenderingContext2D, biome: BiomeId, time: number): void {
    // Outer shell backdrop
    const outerGrad = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    if (biome === 'turnpike') {
      outerGrad.addColorStop(0, '#18131d');
      outerGrad.addColorStop(1, '#120e15');
    } else if (biome === 'bazaar') {
      outerGrad.addColorStop(0, '#101528');
      outerGrad.addColorStop(1, '#0b0e1c');
    } else if (biome === 'foundry') {
      outerGrad.addColorStop(0, '#24120b');
      outerGrad.addColorStop(1, '#140905');
    } else if (biome === 'scriptorium') {
      outerGrad.addColorStop(0, '#130b26');
      outerGrad.addColorStop(1, '#080514');
    } else if (biome.startsWith('hell_')) {
      outerGrad.addColorStop(0, '#2a090c');
      outerGrad.addColorStop(1, '#120305');
    } else {
      outerGrad.addColorStop(0, '#1c1014');
      outerGrad.addColorStop(1, '#110a0d');
    }
    ctx.fillStyle = outerGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    const { left, top, right, bottom } = ARENA_BOUNDS;
    const w = right - left;
    const h = bottom - top;

    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, w, h);
    ctx.clip();

    if (biome === 'turnpike') {
      const floorGrad = ctx.createLinearGradient(left, top, left, bottom);
      floorGrad.addColorStop(0, '#2a242c');
      floorGrad.addColorStop(0.5, '#241f27');
      floorGrad.addColorStop(1, '#1e1922');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(left, top, w, h);

      // Cobblestone tile grid
      ctx.strokeStyle = 'rgba(255, 226, 173, 0.055)';
      ctx.lineWidth = 1;
      const tileW = 41;
      const tileH = 32;
      for (let row = 0; row * tileH < h + tileH; row++) {
        const y = top + row * tileH;
        const offset = (row % 2) * (tileW * 0.5);
        for (let col = -1; col * tileW < w + tileW; col++) {
          const x = left + col * tileW + offset;
          ctx.strokeRect(x + 2, y + 2, tileW - 4, tileH - 4);
        }
      }

      // Medieval highway center dashes (brass inlaid)
      ctx.strokeStyle = 'rgba(235, 184, 92, 0.16)';
      ctx.lineWidth = 4;
      ctx.setLineDash([24, 20]);
      ctx.beginPath();
      ctx.moveTo(270, top + 20);
      ctx.lineTo(270, bottom - 20);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (biome === 'bazaar') {
      const floorGrad = ctx.createLinearGradient(left, top, right, bottom);
      floorGrad.addColorStop(0, '#161b33');
      floorGrad.addColorStop(0.5, '#191f3b');
      floorGrad.addColorStop(1, '#12152b');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(left, top, w, h);

      // Illuminated Rune-Slate circuit grid
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.08)';
      ctx.lineWidth = 1;
      const step = 44;
      for (let x = left; x <= right; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, bottom);
        ctx.stroke();
      }
      for (let y = top; y <= bottom; y += step) {
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();
      }

      // Arcane geometric medallion in center
      ctx.strokeStyle = `rgba(244, 196, 108, ${0.12 + Math.sin(time * 1.5) * 0.04})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(270, 464, 118, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(270, 464, 82, 0, Math.PI * 2);
      ctx.stroke();
    } else if (biome === 'foundry') {
      // NEW BIOME: The Sunken Foundry (molten ember grate & industrial steel floor)
      const floorGrad = ctx.createLinearGradient(left, top, left, bottom);
      floorGrad.addColorStop(0, '#2d1810');
      floorGrad.addColorStop(0.5, '#24120d');
      floorGrad.addColorStop(1, '#1a0c08');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(left, top, w, h);

      // Glowing magma veins underneath grated iron plates
      ctx.strokeStyle = `rgba(249, 115, 22, ${0.14 + Math.sin(time * 2.4) * 0.04})`;
      ctx.lineWidth = 2;
      for (let x = left + 24; x < right; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, bottom);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(253, 186, 116, 0.07)';
      ctx.lineWidth = 1;
      for (let y = top; y <= bottom; y += 40) {
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();
      }

      // Central Crucible Anvil Ring
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.2)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(270, 464, 108, 0, Math.PI * 2);
      ctx.stroke();
    } else if (biome === 'scriptorium') {
      // SECRET BIOME: The Astral Scriptorium (cosmic parchment + rotating astrolabe!)
      const floorGrad = ctx.createRadialGradient(270, 440, 40, 270, 464, 460);
      floorGrad.addColorStop(0, '#231342');
      floorGrad.addColorStop(0.55, '#150c2b');
      floorGrad.addColorStop(1, '#0b0618');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(left, top, w, h);

      // Twinkling starlight specks
      ctx.fillStyle = 'rgba(245, 208, 254, 0.35)';
      for (let i = 0; i < 36; i++) {
        const sx = left + ((i * 97) % (w - 20)) + 10;
        const sy = top + ((i * 151) % (h - 20)) + 10;
        const twinkle = 1 + Math.sin(time * 2.5 + i) * 0.6;
        ctx.beginPath();
        ctx.arc(sx, sy, twinkle, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rotating Astrolabe Constellation Rings
      ctx.save();
      ctx.translate(270, 464);
      ctx.rotate(time * 0.12);
      ctx.strokeStyle = 'rgba(232, 121, 249, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 148, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.16)';
      ctx.beginPath();
      ctx.arc(0, 0, 96, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 96, Math.sin(a) * 96);
        ctx.lineTo(Math.cos(a) * 148, Math.sin(a) * 148);
        ctx.stroke();
      }
      ctx.restore();
    } else if (biome.startsWith('hell_')) {
      // HIGHWAY TO HELL BIOMES (Freeway / Toll-Maze / Furnace / Throne of Brimstone)
      const floorGrad = ctx.createLinearGradient(left, top, left, bottom);
      if (biome === 'hell_throne') {
        floorGrad.addColorStop(0, '#360a10');
        floorGrad.addColorStop(0.5, '#24070b');
        floorGrad.addColorStop(1, '#140305');
      } else {
        floorGrad.addColorStop(0, '#2b0e0e');
        floorGrad.addColorStop(0.5, '#210a0a');
        floorGrad.addColorStop(1, '#160607');
      }
      ctx.fillStyle = floorGrad;
      ctx.fillRect(left, top, w, h);

      // Hellfire lane streaks / obsidian floor grate
      ctx.strokeStyle = `rgba(239, 68, 68, ${0.14 + Math.sin(time * 3) * 0.04})`;
      ctx.lineWidth = biome === 'hell_freeway' ? 3 : 1.5;
      if (biome === 'hell_freeway') {
        ctx.setLineDash([28, 18]);
        for (const lx of [175, 270, 365]) {
          ctx.beginPath();
          ctx.moveTo(lx, top + 12);
          ctx.lineTo(lx, bottom - 12);
          ctx.stroke();
        }
        ctx.setLineDash([]);
      } else {
        for (let x = left; x <= right; x += 48) {
          ctx.beginPath();
          ctx.moveTo(x, top);
          ctx.lineTo(x, bottom);
          ctx.stroke();
        }
        for (let y = top; y <= bottom; y += 48) {
          ctx.beginPath();
          ctx.moveTo(left, y);
          ctx.lineTo(right, y);
          ctx.stroke();
        }
      }

      // Throne of Brimstone / Nine Gears Infernal Sigil in Center
      ctx.save();
      ctx.translate(270, 464);
      ctx.rotate(biome === 'hell_furnace' ? time * 0.35 : -time * 0.15);
      ctx.strokeStyle = `rgba(249, 115, 22, ${0.22 + Math.sin(time * 4) * 0.06})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 128, 0, Math.PI * 2);
      ctx.stroke();
      // 5-point infernal gear star
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * Math.PI * 4) / 5 - Math.PI / 2;
        const px = Math.cos(a) * 110;
        const py = Math.sin(a) * 110;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    } else {
      // Citadel of the Iron Crown
      const floorGrad = ctx.createLinearGradient(left, top, left, bottom);
      floorGrad.addColorStop(0, '#25151a');
      floorGrad.addColorStop(0.5, '#1e1217');
      floorGrad.addColorStop(1, '#170d11');
      ctx.fillStyle = floorGrad;
      ctx.fillRect(left, top, w, h);

      // Forged iron floor plates with diagonal grating
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.065)';
      ctx.lineWidth = 1;
      const step = 48;
      for (let x = left; x <= right; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, top);
        ctx.lineTo(x, bottom);
        ctx.stroke();
      }
      for (let y = top; y <= bottom; y += step) {
        ctx.beginPath();
        ctx.moveTo(left, y);
        ctx.lineTo(right, y);
        ctx.stroke();
      }

      // Iron Crown floor sigil
      ctx.save();
      ctx.translate(270, 464);
      ctx.strokeStyle = `rgba(251, 146, 60, ${0.12 + Math.sin(time * 2) * 0.03})`;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, 125, 0, Math.PI * 2);
      ctx.stroke();
      // Crown spikes
      ctx.beginPath();
      ctx.moveTo(-64, 34);
      ctx.lineTo(-48, -32);
      ctx.lineTo(-18, 6);
      ctx.lineTo(0, -48);
      ctx.lineTo(18, 6);
      ctx.lineTo(48, -32);
      ctx.lineTo(64, 34);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // Subtle inner vignette shadow for depth
    const vig = ctx.createRadialGradient(270, 464, 150, 270, 464, 430);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vig;
    ctx.fillRect(left, top, w, h);

    ctx.restore();
  }

  private drawArenaFrame(ctx: CanvasRenderingContext2D, biome: BiomeId, exitGates: ExitGate[] = []): void {
    const { left, top, right, bottom } = ARENA_BOUNDS;
    const w = right - left;
    const h = bottom - top;

    ctx.save();
    const borderGrad = ctx.createLinearGradient(left, top, right, bottom);
    if (biome === 'turnpike') {
      borderGrad.addColorStop(0, '#d4a359');
      borderGrad.addColorStop(0.5, '#7c5a2d');
      borderGrad.addColorStop(1, '#d4a359');
    } else if (biome === 'bazaar') {
      borderGrad.addColorStop(0, '#38bdf8');
      borderGrad.addColorStop(0.5, '#eab308');
      borderGrad.addColorStop(1, '#c084fc');
    } else if (biome === 'foundry') {
      borderGrad.addColorStop(0, '#fb923c');
      borderGrad.addColorStop(0.5, '#b45309');
      borderGrad.addColorStop(1, '#f97316');
    } else if (biome === 'scriptorium') {
      borderGrad.addColorStop(0, '#e879f9');
      borderGrad.addColorStop(0.5, '#38bdf8');
      borderGrad.addColorStop(1, '#fde047');
    } else if (biome.startsWith('hell_')) {
      borderGrad.addColorStop(0, '#ef4444');
      borderGrad.addColorStop(0.5, '#f97316');
      borderGrad.addColorStop(1, '#fbbf24');
    } else {
      borderGrad.addColorStop(0.5, '#991b1b');
      borderGrad.addColorStop(1, '#fbbf24');
    }

    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 4;

    if (exitGates.length === 0) {
      ctx.strokeRect(left - 2, top - 2, w + 4, h + 4);
    } else {
      // Draw walls solid except open Top Exit Gates AND any Left/Right Hidden Secret Side Door!
      const leftSecret = exitGates.find((g) => g.side === 'left' && g.y !== undefined);
      const rightSecret = exitGates.find((g) => g.side === 'right' && g.y !== undefined);

      // Left wall
      if (leftSecret && leftSecret.y !== undefined) {
        const gTop = leftSecret.y - leftSecret.width * 0.5;
        const gBot = leftSecret.y + leftSecret.width * 0.5;
        ctx.beginPath();
        ctx.moveTo(left - 2, top - 2);
        ctx.lineTo(left - 2, gTop);
        ctx.moveTo(left - 2, gBot);
        ctx.lineTo(left - 2, bottom + 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(left - 2, top - 2);
        ctx.lineTo(left - 2, bottom + 2);
        ctx.stroke();
      }

      // Bottom wall
      ctx.beginPath();
      ctx.moveTo(left - 2, bottom + 2);
      ctx.lineTo(right + 2, bottom + 2);
      ctx.stroke();

      // Right wall
      if (rightSecret && rightSecret.y !== undefined) {
        const gTop = rightSecret.y - rightSecret.width * 0.5;
        const gBot = rightSecret.y + rightSecret.width * 0.5;
        ctx.beginPath();
        ctx.moveTo(right + 2, top - 2);
        ctx.lineTo(right + 2, gTop);
        ctx.moveTo(right + 2, gBot);
        ctx.lineTo(right + 2, bottom + 2);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(right + 2, top - 2);
        ctx.lineTo(right + 2, bottom + 2);
        ctx.stroke();
      }

      // Top wall (open for top exit gates)
      const topGates = exitGates.filter((g) => (g.side ?? 'top') === 'top').sort((a, b) => a.x - b.x);
      let cursorX = left - 2;
      for (const g of topGates) {
        const gLeft = g.x - g.width * 0.5;
        const gRight = g.x + g.width * 0.5;
        if (gLeft > cursorX) {
          ctx.beginPath();
          ctx.moveTo(cursorX, top - 2);
          ctx.lineTo(gLeft, top - 2);
          ctx.stroke();
        }
        cursorX = Math.max(cursorX, gRight);
      }
      if (cursorX < right + 2) {
        ctx.beginPath();
        ctx.moveTo(cursorX, top - 2);
        ctx.lineTo(right + 2, top - 2);
        ctx.stroke();
      }
    }

    // Corner brass rivets
    const corners: Vec2[] = [
      { x: left, y: top },
      { x: right, y: top },
      { x: left, y: bottom },
      { x: right, y: bottom },
    ];
    for (const c of corners) {
      ctx.fillStyle = '#f5d08a';
      ctx.beginPath();
      ctx.arc(c.x, c.y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3b240c';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawObstacle(ctx: CanvasRenderingContext2D, obs: ArenaObstacle, time: number): void {
    ctx.save();
    const flash = obs.hitFlash ?? 0;

    if (obs.kind === 'oil_slick' && obs.radius) {
      const grad = ctx.createRadialGradient(obs.x - 10, obs.y - 10, 4, obs.x, obs.y, obs.radius);
      grad.addColorStop(0, 'rgba(76, 29, 149, 0.45)');
      grad.addColorStop(0.45, 'rgba(15, 23, 42, 0.72)');
      grad.addColorStop(0.82, 'rgba(14, 116, 144, 0.35)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.radius, 0, Math.PI * 2);
      ctx.fill();

      // Shimmering specular wave
      ctx.strokeStyle = `rgba(125, 211, 252, ${0.22 + Math.sin(time * 2.5 + obs.x) * 0.08})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, obs.radius * 0.56, 0.2, 2.1);
      ctx.stroke();
    } else if (obs.kind === 'teleporter' && obs.radius) {
      const col = obs.color ?? '#38bdf8';
      const r = obs.radius;

      const glow = ctx.createRadialGradient(obs.x, obs.y, 2, obs.x, obs.y, r * 1.45);
      glow.addColorStop(0, col);
      glow.addColorStop(0.55, 'rgba(15, 23, 42, 0.75)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.65 + flash * 0.35;
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = 1;
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, r, 0, Math.PI * 2);
      ctx.stroke();

      // Swirling inner portal arcs
      ctx.save();
      ctx.translate(obs.x, obs.y);
      ctx.rotate(time * 2.8);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.62, a, a + 1.1);
        ctx.stroke();
      }
      ctx.restore();

      // Pair letter label
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(obs.pairId ?? 'P', obs.x, obs.y);
    } else if (obs.kind === 'laser_moat' && obs.w && obs.h) {
      const halfW = obs.w * 0.5;
      const halfH = obs.h * 0.5;
      const pulse = 0.75 + Math.sin(time * 12) * 0.25;

      // Emitter trench
      ctx.fillStyle = 'rgba(220, 38, 38, 0.25)';
      ctx.fillRect(obs.x - halfW, obs.y - halfH - 4, obs.w, obs.h + 8);

      // Core plasma beam
      const grad = ctx.createLinearGradient(obs.x, obs.y - halfH, obs.x, obs.y + halfH);
      grad.addColorStop(0, 'rgba(239, 68, 68, 0.2)');
      grad.addColorStop(0.5, `rgba(254, 202, 202, ${0.85 * pulse})`);
      grad.addColorStop(1, 'rgba(239, 68, 68, 0.2)');
      ctx.fillStyle = grad;
      ctx.fillRect(obs.x - halfW, obs.y - halfH, obs.w, obs.h);

      // Iron emitter caps
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 1.5;
      ctx.fillRect(obs.x - halfW - 6, obs.y - halfH - 3, 10, obs.h + 6);
      ctx.strokeRect(obs.x - halfW - 6, obs.y - halfH - 3, 10, obs.h + 6);
      ctx.fillRect(obs.x + halfW - 4, obs.y - halfH - 3, 10, obs.h + 6);
      ctx.strokeRect(obs.x + halfW - 4, obs.y - halfH - 3, 10, obs.h + 6);
    } else if (obs.kind === 'bumper_rect' && obs.w && obs.h) {
      const x = obs.x - obs.w * 0.5;
      const y = obs.y - obs.h * 0.5;

      // Drop shadow
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(x + 3, y + 5, obs.w, obs.h);

      // Forged steel body
      ctx.fillStyle = flash > 0.1 ? '#fef08a' : '#3f3542';
      ctx.fillRect(x, y, obs.w, obs.h);

      // Hazard diagonal stripes
      ctx.save();
      ctx.beginPath();
      ctx.rect(x + 2, y + 2, obs.w - 4, obs.h - 4);
      ctx.clip();
      ctx.fillStyle = 'rgba(245, 158, 11, 0.42)';
      for (let sx = x - 20; sx < x + obs.w + 20; sx += 18) {
        ctx.beginPath();
        ctx.moveTo(sx, y + obs.h);
        ctx.lineTo(sx + 8, y + obs.h);
        ctx.lineTo(sx + 18, y);
        ctx.lineTo(sx + 10, y);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      ctx.strokeStyle = flash > 0.1 ? '#ffffff' : '#d4a359';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(x, y, obs.w, obs.h);

      // Rivets
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.arc(x + 6, y + obs.h * 0.5, 2.2, 0, Math.PI * 2);
      ctx.arc(x + obs.w - 6, y + obs.h * 0.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (obs.kind === 'exit_peg' && obs.radius) {
      const r = obs.radius;
      const col = obs.color ?? '#fbbf24';

      // Soft glow
      const glow = ctx.createRadialGradient(obs.x, obs.y, 2, obs.x, obs.y, r * 1.65);
      glow.addColorStop(0, flash > 0.1 ? 'rgba(255,255,255,0.9)' : `${col}66`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, r * 1.65, 0, Math.PI * 2);
      ctx.fill();

      // Gleaming Peglin brass/rune peg
      ctx.fillStyle = flash > 0.1 ? '#ffffff' : '#261d34';
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = flash > 0.1 ? '#ffffff' : col;
      ctx.lineWidth = 3;
      ctx.stroke();

      // Inner jewel rivet
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    } else if (obs.kind === 'prism_pillar' && obs.radius) {
      const r = obs.radius;
      // Outer refraction aura
      const aura = ctx.createRadialGradient(obs.x, obs.y, r * 0.3, obs.x, obs.y, r * 1.7);
      aura.addColorStop(0, flash > 0.1 ? 'rgba(255,255,255,0.8)' : 'rgba(56, 189, 248, 0.42)');
      aura.addColorStop(1, 'rgba(192, 132, 252, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(obs.x, obs.y, r * 1.7, 0, Math.PI * 2);
      ctx.fill();

      // Octagonal crystal body
      ctx.save();
      ctx.translate(obs.x, obs.y);
      ctx.rotate(time * 0.4);
      ctx.beginPath();
      const sides = 8;
      for (let i = 0; i < sides; i++) {
        const a = (i * Math.PI * 2) / sides;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      const crystalGrad = ctx.createLinearGradient(-r, -r, r, r);
      crystalGrad.addColorStop(0, flash > 0.1 ? '#ffffff' : '#7dd3fc');
      crystalGrad.addColorStop(0.5, '#6366f1');
      crystalGrad.addColorStop(1, '#e879f9');
      ctx.fillStyle = crystalGrad;
      ctx.fill();
      ctx.strokeStyle = '#e0f2fe';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner crystal facet
      ctx.fillStyle = 'rgba(255,255,255,0.38)';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.55);
      ctx.lineTo(r * 0.5, 0);
      ctx.lineTo(0, r * 0.55);
      ctx.lineTo(-r * 0.5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    } else if (obs.kind === 'pendulum' && obs.radius && obs.anchorX !== undefined && obs.anchorY !== undefined) {
      // Chain & Anchor
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.55)';
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(obs.anchorX, obs.anchorY);
      ctx.lineTo(obs.x, obs.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // Pivot bolt
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(obs.anchorX, obs.anchorY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Spiked iron bob
      const r = obs.radius;
      ctx.save();
      ctx.translate(obs.x, obs.y);
      ctx.rotate(time * 4);
      ctx.fillStyle = '#cbd5e1';
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI * 2) / 8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a - 0.18) * (r * 0.8), Math.sin(a - 0.18) * (r * 0.8));
        ctx.lineTo(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6));
        ctx.lineTo(Math.cos(a + 0.18) * (r * 0.8), Math.sin(a + 0.18) * (r * 0.8));
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = flash > 0.1 ? '#fef08a' : '#334155';
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
  }

  private drawBonusOrbs(ctx: CanvasRenderingContext2D, orbs: BonusCogOrb[], time: number): void {
    ctx.save();
    for (const orb of orbs) {
      if (orb.collected) continue;
      const bob = Math.sin(time * 4.5 + orb.x) * 2.5;
      const oy = orb.y + bob;

      const glow = ctx.createRadialGradient(orb.x, oy, 2, orb.x, oy, orb.radius * 1.8);
      glow.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
      glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(orb.x, oy, orb.radius * 1.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(orb.x, oy);
      ctx.rotate(time * 2.2);
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#fffbeb';
      ctx.lineWidth = 1.6;
      // 6-tooth mini cog
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI * 2) / 6;
        const rOut = orb.radius;
        const rIn = orb.radius * 0.7;
        ctx.lineTo(Math.cos(a) * rOut, Math.sin(a) * rOut);
        ctx.lineTo(Math.cos(a + Math.PI / 6) * rIn, Math.sin(a + Math.PI / 6) * rIn);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#1e162a';
      ctx.beginPath();
      ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  private drawExitGates(
    ctx: CanvasRenderingContext2D,
    gates: ExitGate[],
    time: number,
    language: Language,
    aimedGateId: string | null
  ): void {
    ctx.save();
    const topY = ARENA_BOUNDS.top;

    for (const gate of gates) {
      const side = gate.side ?? 'top';
      const isAimed = aimedGateId === gate.nodeId;
      const pulse = 0.72 + Math.sin(time * 6.5) * 0.28;

      if ((side === 'left' || side === 'right') && gate.y !== undefined) {
        // HIDDEN SECRET RIFT SIDE DOOR! Flickering mysterious violet rift on the side wall!
        const halfH = gate.width * 0.5;
        const wallX = side === 'left' ? ARENA_BOUNDS.left : ARENA_BOUNDS.right;
        const inward = side === 'left' ? 1 : -1;

        const beam = ctx.createLinearGradient(wallX, gate.y, wallX + inward * 68, gate.y);
        beam.addColorStop(0, isAimed ? 'rgba(232,121,249,0.85)' : 'rgba(192,132,252,0.52)');
        beam.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = beam;
        ctx.fillRect(
          side === 'left' ? wallX : wallX - 68,
          gate.y - halfH,
          68,
          gate.width
        );

        ctx.strokeStyle = isAimed ? '#ffffff' : '#e879f9';
        ctx.shadowColor = '#e879f9';
        ctx.shadowBlur = isAimed ? 20 : 12;
        ctx.lineWidth = isAimed ? 5 : 3.5;
        ctx.beginPath();
        ctx.moveTo(wallX, gate.y - halfH);
        ctx.lineTo(wallX, gate.y + halfH);
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Subtle flickering mystery glyph ("🌌 ???") tucked neatly beside the wall crack
        ctx.fillStyle = isAimed ? 'rgba(59, 7, 100, 0.96)' : 'rgba(24, 12, 42, 0.88)';
        ctx.strokeStyle = isAimed ? '#fde047' : '#e879f9';
        ctx.lineWidth = isAimed ? 2.2 : 1.5;
        const badgeX = wallX + inward * 34;
        ctx.beginPath();
        ctx.roundRect(badgeX - 28, gate.y - 13, 56, 26, 8);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#f5d0fe';
        ctx.font = '900 11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`🌌 ???`, badgeX, gate.y);
        continue;
      }

      const halfW = gate.width * 0.5;
      const gLeft = gate.x - halfW;
      const gRight = gate.x + halfW;

      // Glowing funnel beam spilling down from open top archway
      const beam = ctx.createLinearGradient(gate.x, topY - 8, gate.x, topY + 86);
      beam.addColorStop(0, isAimed ? `${gate.color}cc` : `${gate.color}88`);
      beam.addColorStop(0.5, isAimed ? `${gate.color}44` : `${gate.color}24`);
      beam.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = beam;
      ctx.fillRect(gLeft, topY - 4, gate.width, 90);

      // Gate threshold energy bar
      ctx.strokeStyle = isAimed ? '#ffffff' : gate.color;
      ctx.shadowColor = gate.color;
      ctx.shadowBlur = isAimed ? 18 : 10;
      ctx.lineWidth = isAimed ? 5 : 3.5;
      ctx.beginPath();
      ctx.moveTo(gLeft, topY);
      ctx.lineTo(gRight, topY);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Forged brass gateposts
      ctx.fillStyle = '#fde08d';
      ctx.strokeStyle = '#3b240c';
      ctx.lineWidth = 2;
      ctx.fillRect(gLeft - 5, topY - 8, 10, 18);
      ctx.strokeRect(gLeft - 5, topY - 8, 10, 18);
      ctx.fillRect(gRight - 5, topY - 8, 10, 18);
      ctx.strokeRect(gRight - 5, topY - 8, 10, 18);

      // Animated upward chevrons guiding the player into the gate!
      const chevOffset = (time * 24) % 18;
      ctx.strokeStyle = isAimed ? '#ffffff' : gate.color;
      ctx.globalAlpha = (isAimed ? 0.95 : 0.65) * pulse;
      ctx.lineWidth = 2.4;
      for (let i = 0; i < 2; i++) {
        const cy = topY + 62 - i * 18 - chevOffset;
        if (cy < topY + 14) continue;
        ctx.beginPath();
        ctx.moveTo(gate.x - 14, cy + 7);
        ctx.lineTo(gate.x, cy);
        ctx.lineTo(gate.x + 14, cy + 7);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Prominent Node Destination Plaque right inside the open archway!
      const label = language === 'nl' ? gate.labelNl : gate.labelEn;
      const plaqueW = Math.min(gate.width - 10, 146);
      const plaqueH = 30;
      ctx.fillStyle = isAimed ? 'rgba(30, 22, 48, 0.98)' : 'rgba(16, 12, 26, 0.92)';
      ctx.strokeStyle = isAimed ? '#fde047' : gate.color;
      ctx.lineWidth = isAimed ? 2.5 : 1.8;
      ctx.beginPath();
      ctx.roundRect(gate.x - plaqueW * 0.5, topY + 8, plaqueW, plaqueH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${gate.icon} ${label}`, gate.x, topY + 23);
    }

    ctx.restore();
  }

  private drawExhaustTrail(ctx: CanvasRenderingContext2D, nodes: ExhaustNode[], time: number): void {
    if (nodes.length === 0) return;
    ctx.save();
    for (const n of nodes) {
      const ratio = Math.max(0, n.life / n.maxLife);
      const r = n.radius * (0.65 + 0.35 * ratio);
      const baseColor = n.pigment ? PIGMENT_CATALOG[n.pigment].color : '#f97316';
      const grad = ctx.createRadialGradient(n.x, n.y, 1, n.x, n.y, r);
      grad.addColorStop(0, n.ignited ? '#fef08a' : '#fdba74');
      grad.addColorStop(0.5, baseColor);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.globalAlpha = ratio * (0.55 + Math.sin(time * 14 + n.x) * 0.12);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawPaintedWalls(ctx: CanvasRenderingContext2D, walls: PaintedWallSegment[], time: number): void {
    if (walls.length === 0) return;
    ctx.save();
    for (const w of walls) {
      const col = PIGMENT_CATALOG[w.pigment].color;
      ctx.strokeStyle = col;
      ctx.shadowColor = col;
      ctx.shadowBlur = 10 + Math.sin(time * 6) * 3;
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.globalAlpha = Math.min(1, w.life * 0.85);
      ctx.beginPath();
      if (w.side === 'left') {
        ctx.moveTo(ARENA_BOUNDS.left + 2, w.pos - w.length * 0.5);
        ctx.lineTo(ARENA_BOUNDS.left + 2, w.pos + w.length * 0.5);
      } else if (w.side === 'right') {
        ctx.moveTo(ARENA_BOUNDS.right - 2, w.pos - w.length * 0.5);
        ctx.lineTo(ARENA_BOUNDS.right - 2, w.pos + w.length * 0.5);
      } else if (w.side === 'top') {
        ctx.moveTo(w.pos - w.length * 0.5, ARENA_BOUNDS.top + 2);
        ctx.lineTo(w.pos + w.length * 0.5, ARENA_BOUNDS.top + 2);
      } else {
        ctx.moveTo(w.pos - w.length * 0.5, ARENA_BOUNDS.bottom - 2);
        ctx.lineTo(w.pos + w.length * 0.5, ARENA_BOUNDS.bottom - 2);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawEnemyTelegraph(
    ctx: CanvasRenderingContext2D,
    enemy: EnemyEntity,
    time: number,
    highlighted: boolean
  ): void {
    const intent = enemy.intent;
    const pulse = 0.55 + Math.sin(time * 5.5) * 0.2;
    const baseAlpha = highlighted ? 0.42 : 0.22;

    ctx.save();
    if (intent.type === 'melee_cleave' || intent.type === 'overclock_nova') {
      const r = intent.radius ?? 95;
      const fill = intent.type === 'overclock_nova' ? `rgba(249, 115, 22, ${baseAlpha})` : `rgba(239, 68, 68, ${baseAlpha})`;
      const stroke = intent.type === 'overclock_nova' ? `rgba(251, 146, 60, ${pulse + 0.2})` : `rgba(248, 113, 113, ${pulse + 0.2})`;
      ctx.fillStyle = fill;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = highlighted ? 2.5 : 1.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (intent.type === 'charge_line') {
      const w = intent.width ?? enemy.radius * 2;
      ctx.strokeStyle = `rgba(239, 68, 68, ${baseAlpha + 0.08})`;
      ctx.lineWidth = w;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(intent.targetX, intent.targetY);
      ctx.stroke();

      // Center movement arrow
      ctx.strokeStyle = `rgba(254, 202, 202, ${pulse + 0.25})`;
      ctx.lineWidth = 2.5;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(intent.targetX, intent.targetY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Arrowhead
      const ang = Math.atan2(intent.targetY - enemy.y, intent.targetX - enemy.x);
      ctx.fillStyle = '#fca5a5';
      ctx.beginPath();
      ctx.moveTo(intent.targetX, intent.targetY);
      ctx.lineTo(intent.targetX - Math.cos(ang - 0.5) * 14, intent.targetY - Math.sin(ang - 0.5) * 14);
      ctx.lineTo(intent.targetX - Math.cos(ang + 0.5) * 14, intent.targetY - Math.sin(ang + 0.5) * 14);
      ctx.closePath();
      ctx.fill();
    } else if (intent.type === 'bomb_lob') {
      const r = intent.radius ?? 68;
      // Curved lob arc
      ctx.strokeStyle = `rgba(251, 146, 60, ${pulse * 0.7})`;
      ctx.lineWidth = 1.8;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.quadraticCurveTo(
        (enemy.x + intent.targetX) * 0.5,
        Math.min(enemy.y, intent.targetY) - 45,
        intent.targetX,
        intent.targetY
      );
      ctx.stroke();
      ctx.setLineDash([]);

      // Red blast circle
      ctx.fillStyle = `rgba(239, 68, 68, ${baseAlpha + 0.06})`;
      ctx.strokeStyle = `rgba(248, 113, 113, ${pulse + 0.25})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(intent.targetX, intent.targetY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (intent.type === 'laser_beam') {
      const w = intent.width ?? 28;
      ctx.save();
      ctx.beginPath();
      ctx.rect(ARENA_BOUNDS.left, ARENA_BOUNDS.top, ARENA_BOUNDS.right - ARENA_BOUNDS.left, ARENA_BOUNDS.bottom - ARENA_BOUNDS.top);
      ctx.clip();

      ctx.strokeStyle = `rgba(239, 68, 68, ${baseAlpha + 0.06})`;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(intent.targetX, intent.targetY);
      ctx.stroke();

      ctx.strokeStyle = `rgba(254, 226, 226, ${pulse + 0.2})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.moveTo(enemy.x, enemy.y);
      ctx.lineTo(intent.targetX, intent.targetY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (intent.type === 'grid_strike' && intent.gridCells) {
      for (const cell of intent.gridCells) {
        ctx.fillStyle = `rgba(239, 68, 68, ${baseAlpha + 0.08})`;
        ctx.strokeStyle = `rgba(251, 113, 133, ${pulse + 0.25})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(cell.x, cell.y, cell.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Rune crosshair inside zone
        ctx.strokeStyle = 'rgba(254, 202, 202, 0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(cell.x - 10, cell.y);
        ctx.lineTo(cell.x + 10, cell.y);
        ctx.moveTo(cell.x, cell.y - 10);
        ctx.lineTo(cell.x, cell.y + 10);
        ctx.stroke();
      }
    } else if (intent.type === 'summon') {
      const r = intent.radius ?? 34;
      ctx.strokeStyle = `rgba(192, 132, 252, ${pulse + 0.25})`;
      ctx.fillStyle = 'rgba(168, 85, 247, 0.16)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(intent.targetX, intent.targetY, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (intent.type === 'shield_wall') {
      ctx.strokeStyle = `rgba(56, 189, 248, ${pulse + 0.2})`;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(enemy.x, enemy.y, enemy.radius + 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  private drawAimPreview(ctx: CanvasRenderingContext2D, data: RenderContextData): void {
    const { hero, trajectory, pullRatio, anchorX, anchorY, currentX, currentY } = data.aiming;
    if (!hero || !trajectory) return;

    const isHarv = hero.heroId === 'harv';
    const isLil = hero.heroId === 'lil';
    const baseColor = isHarv
      ? '#fbbf24'
      : isLil
      ? '#fb923c'
      : PIGMENT_CATALOG[hero.activePigment].color;

    ctx.save();

    // 1. Slingshot pullback tether from touch anchor to drag finger (subtle visual feedback)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(anchorX, anchorY);
    ctx.lineTo(currentX, currentY);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Power ring around hero
    ctx.strokeStyle = baseColor;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(
      hero.x,
      hero.y,
      hero.radius + 12,
      -Math.PI / 2,
      -Math.PI / 2 + Math.PI * 2 * pullRatio
    );
    ctx.stroke();

    // 3. Crisp dotted trajectory line including first bounce!
    const pts = trajectory.points;
    if (pts.length >= 2) {
      ctx.strokeStyle =
        trajectory.firstHitKind === 'ally'
          ? '#fde047'
          : trajectory.firstHitKind === 'pea'
          ? '#86efac'
          : trajectory.firstHitKind === 'enemy'
          ? '#ff5a79'
          : baseColor;
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.setLineDash([2, 12]);
      ctx.lineDashOffset = -data.time * 42;
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Bounce diamond marker
      if (trajectory.bouncePoint) {
        const bp = trajectory.bouncePoint;
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = baseColor;
        ctx.lineWidth = 2;
        ctx.save();
        ctx.translate(bp.x, bp.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillRect(-5, -5, 10, 10);
        ctx.strokeRect(-5, -5, 10, 10);
        ctx.restore();
      }

      // Impact ghost ring at hit point
      if (trajectory.firstHitPoint) {
        const hp = trajectory.firstHitPoint;
        ctx.strokeStyle = trajectory.firstHitKind === 'ally' ? '#fde047' : '#ff4d6d';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(hp.x, hp.y, hero.radius * 0.9, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  private drawHero(
    ctx: CanvasRenderingContext2D,
    hero: HeroEntity,
    time: number,
    isSelected: boolean,
    isLocked: boolean,
    tagTeamGlow: boolean,
    isResonanceTarget: boolean,
    resonanceLabel: string,
    restingLabel: string,
    phase: RenderContextData['phase']
  ): void {
    const r = hero.radius;
    ctx.save();

    // Selection / Tag-Team / Resonance indicator rings
    if (isResonanceTarget) {
      const pulse = 1 + Math.sin(time * 12) * 0.12;
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(hero.x, hero.y, (r + 12) * pulse, 0, Math.PI * 2);
      ctx.stroke();

      // Resonance callout pill
      ctx.fillStyle = 'rgba(20, 14, 30, 0.92)';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1.5;
      const pillW = 148;
      const pillH = 22;
      ctx.beginPath();
      ctx.roundRect(hero.x - pillW * 0.5, hero.y - r - 38, pillW, pillH, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`⚡ ${resonanceLabel}`, hero.x, hero.y - r - 27);
    } else if (isSelected && phase === 'aim') {
      ctx.save();
      ctx.translate(hero.x, hero.y);
      ctx.rotate(time * 1.4);
      ctx.strokeStyle = tagTeamGlow
        ? '#fde047'
        : hero.heroId === 'harv'
        ? '#f59e0b'
        : hero.heroId === 'lil'
        ? '#fb923c'
        : PIGMENT_CATALOG[hero.activePigment].color;
      ctx.lineWidth = tagTeamGlow ? 3 : 2;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }

    // Resonance aura when triggered
    if (hero.resonanceGlow > 0.05) {
      const glow = ctx.createRadialGradient(hero.x, hero.y, r * 0.5, hero.x, hero.y, r * 2.1);
      glow.addColorStop(0, `rgba(253, 224, 71, ${hero.resonanceGlow * 0.7})`);
      glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(hero.x, hero.y, r * 2.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drop shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(hero.x + 2, hero.y + 6, r * 0.95, r * 0.75, 0, 0, Math.PI * 2);
    ctx.fill();

    if (hero.heroId === 'harv') {
      this.drawHarvToken(ctx, hero, time);
    } else if (hero.heroId === 'lil') {
      this.drawLilToken(ctx, hero, time);
    } else {
      this.drawAisToken(ctx, hero, time);
    }

    // Hero name pill when in aim phase
    if (phase === 'aim') {
      const label = isLocked ? `🔒 ${restingLabel}` : hero.name.toUpperCase();
      const pillW = isLocked ? 74 : 48;
      ctx.fillStyle = isLocked ? 'rgba(15, 12, 22, 0.65)' : 'rgba(15, 12, 22, 0.85)';
      ctx.beginPath();
      ctx.roundRect(hero.x - pillW * 0.5, hero.y + r + 5, pillW, 15, 6);
      ctx.fill();
      ctx.fillStyle = isLocked ? '#94a3b8' : isSelected ? '#fef08a' : '#cbd5e1';
      ctx.font = 'bold 9.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, hero.x, hero.y + r + 12.5);
    }

    ctx.restore();
  }

  private drawHarvToken(ctx: CanvasRenderingContext2D, hero: HeroEntity, time: number): void {
    const r = hero.radius;
    const coatCol = hero.coatedPigment ? PIGMENT_CATALOG[hero.coatedPigment].color : null;

    ctx.save();
    ctx.translate(hero.x, hero.y);
    ctx.rotate(hero.angle + Math.PI / 2); // forward is -Y in local space

    // Volumetric Headlight Cone shining forward (-Y)
    const beamGrad = ctx.createLinearGradient(0, -r * 0.7, 0, -r * 3.8);
    beamGrad.addColorStop(0, coatCol ? 'rgba(255,255,255,0.34)' : 'rgba(254, 240, 138, 0.34)');
    beamGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(-6, -r * 0.6);
    ctx.lineTo(-26, -r * 3.6);
    ctx.lineTo(26, -r * 3.6);
    ctx.lineTo(6, -r * 0.6);
    ctx.closePath();
    ctx.fill();

    // Base token ring (brass & steel)
    ctx.fillStyle = '#1f1824';
    ctx.strokeStyle = coatCol ?? '#f59e0b';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Front & Rear Armored Tires
    ctx.fillStyle = coatCol ?? '#111827';
    ctx.fillRect(-5, -r + 2, 10, 13);
    ctx.fillRect(-6, r - 15, 12, 13);

    // Twin Dragon-Nostril Exhaust Pipes (glowing embers at back)
    const ember = 0.65 + Math.sin(time * 16) * 0.35;
    ctx.fillStyle = '#64748b';
    ctx.fillRect(-14, 4, 5, 14);
    ctx.fillRect(9, 4, 5, 14);
    ctx.fillStyle = `rgba(249, 115, 22, ${ember})`;
    ctx.beginPath();
    ctx.arc(-11.5, 19, 3.2, 0, Math.PI * 2);
    ctx.arc(11.5, 19, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Iron-Steed Armored Chassis & Rune-Pistons
    const chassisGrad = ctx.createLinearGradient(-12, -16, 12, 14);
    chassisGrad.addColorStop(0, '#94a3b8');
    chassisGrad.addColorStop(0.5, '#475569');
    chassisGrad.addColorStop(1, '#1e293b');
    ctx.fillStyle = chassisGrad;
    ctx.beginPath();
    ctx.moveTo(0, -r + 4);
    ctx.lineTo(13, -4);
    ctx.lineTo(11, 13);
    ctx.lineTo(-11, 13);
    ctx.lineTo(-13, -4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Glowing Headlight Lens
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(0, -r + 7, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Harv's Armored Pauldrons & Knight Visor Helmet
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.ellipse(-8, 1, 5.5, 4, -0.3, 0, Math.PI * 2);
    ctx.ellipse(8, 1, 5.5, 4, 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = hero.hitFlash > 0.1 ? '#ffffff' : '#e2e8f0';
    ctx.beginPath();
    ctx.arc(0, 1, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Visor slit (glowing rune gold)
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(-4.5, -2.5, 9, 2.5);

    ctx.restore();
  }

  private drawAisToken(ctx: CanvasRenderingContext2D, hero: HeroEntity, time: number): void {
    const r = hero.radius;
    const pig = PIGMENT_CATALOG[hero.activePigment];

    ctx.save();
    ctx.translate(hero.x, hero.y);

    // Subtle chromatic glow halo
    const halo = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.65);
    halo.addColorStop(0, `${pig.color}66`);
    halo.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Token Base
    ctx.fillStyle = '#141328';
    ctx.strokeStyle = pig.color;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Swirling Chromamancer Cloak
    ctx.save();
    ctx.rotate(hero.angle + Math.PI / 2);
    const cloakGrad = ctx.createLinearGradient(-12, -12, 12, 14);
    cloakGrad.addColorStop(0, '#312e81');
    cloakGrad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.quadraticCurveTo(15, 0, 11 + Math.sin(time * 7) * 2, 14);
    ctx.quadraticCurveTo(0, 9, -11 - Math.sin(time * 7) * 2, 14);
    ctx.quadraticCurveTo(-15, 0, 0, -13);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Apprentice Hood / Scribe Cowl & Illuminated Brush Accent
    ctx.fillStyle = hero.hitFlash > 0.1 ? '#ffffff' : '#4338ca';
    ctx.beginPath();
    ctx.arc(0, -2, 7.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pig.glow;
    ctx.beginPath();
    ctx.arc(0, -4, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3 Orbiting Volatile Pigment Orbs!
    for (let i = 0; i < 3; i++) {
      const a = time * 3.1 + (i * Math.PI * 2) / 3;
      const ox = Math.cos(a) * (r + 4.5);
      const oy = Math.sin(a) * (r + 4.5);
      ctx.fillStyle = pig.color;
      ctx.shadowColor = pig.glow;
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(ox, oy, 3.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ox - 1, oy - 1, 1.3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  private drawLilToken(ctx: CanvasRenderingContext2D, hero: HeroEntity, time: number): void {
    const r = hero.radius;
    const stanceColor =
      hero.lilStance === 'foxfire'
        ? '#fb923c'
        : hero.lilStance === 'howl'
        ? '#f472b6'
        : '#f59e0b';

    ctx.save();
    ctx.translate(hero.x, hero.y);
    ctx.rotate(hero.angle + Math.PI / 2);

    // Subtle feral aura
    const aura = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 1.6);
    aura.addColorStop(0, `${stanceColor}55`);
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Sweeping fluffy Foxtail trailing behind (+Y in local space)
    const wag = Math.sin(time * 10) * 5;
    ctx.fillStyle = '#ea580c';
    ctx.beginPath();
    ctx.moveTo(-4, r * 0.55);
    ctx.quadraticCurveTo(wag - 10, r * 1.35, wag, r * 1.85);
    ctx.quadraticCurveTo(wag + 11, r * 1.35, 4, r * 0.55);
    ctx.closePath();
    ctx.fill();
    // Fluffy white-cream tail tip
    ctx.fillStyle = '#fff7ed';
    ctx.beginPath();
    ctx.arc(wag, r * 1.65, 5.2, 0, Math.PI * 2);
    ctx.fill();

    // Token Base
    ctx.fillStyle = '#29150c';
    ctx.strokeStyle = stanceColor;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pointy Feral Fox Ears
    ctx.fillStyle = '#ea580c';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 1.4;
    // Left ear
    ctx.beginPath();
    ctx.moveTo(-11, -3);
    ctx.lineTo(-15, -r - 4);
    ctx.lineTo(-3, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right ear
    ctx.beginPath();
    ctx.moveTo(11, -3);
    ctx.lineTo(15, -r - 4);
    ctx.lineTo(3, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cream inner ear tufts
    ctx.fillStyle = '#ffedd5';
    ctx.beginPath();
    ctx.moveTo(-10, -5);
    ctx.lineTo(-12.5, -r);
    ctx.lineTo(-5.5, -9);
    ctx.closePath();
    ctx.moveTo(10, -5);
    ctx.lineTo(12.5, -r);
    ctx.lineTo(5.5, -9);
    ctx.closePath();
    ctx.fill();

    // Foxlet Face & Cheek Fur
    ctx.fillStyle = hero.hitFlash > 0.1 ? '#ffffff' : '#f97316';
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.fill();

    // Cream muzzle
    ctx.fillStyle = '#fff7ed';
    ctx.beginPath();
    ctx.ellipse(0, -6, 6.5, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cute dark fox nose
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(0, -9.5, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // Fierce Glowing Emerald-Gold Eyes!
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(-5, -2.5, 2.6, 0, Math.PI * 2);
    ctx.arc(5, -2.5, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(-5.6, -3.2, 1, 0, Math.PI * 2);
    ctx.arc(4.4, -3.2, 1, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  private drawPeaCompanion(
    ctx: CanvasRenderingContext2D,
    pea: PeaEntity,
    time: number,
    isTargeted: boolean
  ): void {
    const r = pea.radius;
    const bob = Math.sin(time * 5 + pea.cloneIndex * 2) * 2.5;
    const py = pea.y + bob;

    ctx.save();
    ctx.translate(pea.x, py);

    // Teleport arrival ring
    if (pea.teleportAnim > 0.05) {
      ctx.strokeStyle = `rgba(134, 239, 172, ${pea.teleportAnim})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r + (1 - pea.teleportAnim) * 28, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Target reticle when aiming directly at Pea!
    if (isTargeted) {
      const pulse = 1 + Math.sin(time * 12) * 0.1;
      ctx.strokeStyle = '#86efac';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(0, 0, (r + 11) * pulse, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(14, 28, 18, 0.94)';
      ctx.strokeStyle = '#86efac';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-64, -r - 36, 128, 22, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#bbf7d0';
      ctx.font = '900 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('🥜 PEANUT BOOST!', 0, -r - 25);
    }

    // Warm golden-green companion aura
    const glow = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 1.65);
    glow.addColorStop(0, pea.hitFlash > 0.1 ? 'rgba(255,255,255,0.85)' : 'rgba(250, 204, 21, 0.42)');
    glow.addColorStop(1, 'rgba(74, 222, 128, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.65, 0, Math.PI * 2);
    ctx.fill();

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.beginPath();
    ctx.ellipse(1, r * 0.85, r * 0.78, r * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Adorable Peanut Double-Lobe Shell Body!
    const shellGrad = ctx.createLinearGradient(-12, -16, 12, 16);
    shellGrad.addColorStop(0, pea.hitFlash > 0.1 ? '#ffffff' : '#fde68a');
    shellGrad.addColorStop(0.55, '#d9a441');
    shellGrad.addColorStop(1, '#a16207');
    ctx.fillStyle = shellGrad;
    ctx.strokeStyle = '#fef3c7';
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    ctx.arc(0, -7, 11.5, Math.PI * 0.9, Math.PI * 2.1);
    ctx.quadraticCurveTo(9, 0, 12.5, 6);
    ctx.arc(0, 8, 12.5, -0.15, Math.PI + 0.15);
    ctx.quadraticCurveTo(-9, 0, -11.5, -7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute Peanut Face & Rosy Cheeks
    ctx.fillStyle = '#291708';
    ctx.beginPath();
    ctx.arc(-4.2, -5.5, 2, 0, Math.PI * 2);
    ctx.arc(4.2, -5.5, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(251, 113, 133, 0.7)';
    ctx.beginPath();
    ctx.arc(-7.5, -3, 2.2, 0, Math.PI * 2);
    ctx.arc(7.5, -3, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#291708';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, -3.5, 3, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // Tiny green sprout leaf on top of Pea's head!
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.ellipse(3, -r + 1, 5.5, 2.8, -0.45, 0, Math.PI * 2);
    ctx.fill();

    // Crisp "PEA" label pill
    ctx.fillStyle = 'rgba(15, 23, 16, 0.85)';
    ctx.beginPath();
    ctx.roundRect(-18, r + 3, 36, 13, 5);
    ctx.fill();
    ctx.fillStyle = '#bbf7d0';
    ctx.font = '900 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PEA', 0, r + 9.5);

    ctx.restore();
  }

  private drawEnemy(
    ctx: CanvasRenderingContext2D,
    enemy: EnemyEntity,
    time: number,
    isInspected: boolean,
    isTargeted: boolean
  ): void {
    const r = enemy.radius;
    const squash = 1 + enemy.squash * 0.18;

    ctx.save();
    ctx.translate(enemy.x, enemy.y);

    // Target reticle if player aim points directly at this enemy
    if (isTargeted) {
      ctx.save();
      ctx.rotate(time * 3);
      ctx.strokeStyle = '#ff4d6d';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([7, 5]);
      ctx.beginPath();
      ctx.arc(0, 0, r + 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    } else if (isInspected) {
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r + 7, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Pigment coating halo
    if (enemy.pigment) {
      const pig = PIGMENT_CATALOG[enemy.pigment];
      const glow = ctx.createRadialGradient(0, 0, r * 0.6, 0, 0, r + 11);
      glow.addColorStop(0, `${pig.color}aa`);
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, r + 11, 0, Math.PI * 2);
      ctx.fill();
    }

    // Boss Phase 2 Overclock Fire Aura
    if (enemy.isBoss && enemy.phase >= 2) {
      const aura = ctx.createRadialGradient(0, 0, r * 0.8, 0, 0, r + 20);
      aura.addColorStop(0, 'rgba(249, 115, 22, 0.55)');
      aura.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, r + 20 + Math.sin(time * 10) * 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.ellipse(2, 6, r * 0.95, r * 0.78, 0, 0, Math.PI * 2);
    ctx.fill();

    // Squash & stretch on impact
    ctx.save();
    ctx.scale(squash, 1 / squash);

    // Archetype-specific procedural token art
    const bodyColor =
      enemy.hitFlash > 0.1
        ? '#ffffff'
        : enemy.archetype === 'highwayman'
        ? '#5b3a29'
        : enemy.archetype === 'steam_goblin'
        ? '#2f5e3e'
        : enemy.archetype === 'toll_juggernaut'
        ? '#7c2d12'
        : enemy.archetype === 'signal_mage'
        ? '#312e81'
        : enemy.archetype === 'drone_hawk'
        ? '#0f766e'
        : enemy.archetype === 'algorithmancer'
        ? '#4c1d95'
        : enemy.archetype === 'mecha_guard'
        ? '#475569'
        : enemy.archetype === 'shield_node'
        ? '#0369a1'
        : enemy.archetype === 'magma_smith' || enemy.archetype === 'crucible_colossus'
        ? '#9a3412'
        : enemy.archetype === 'boiler_hound'
        ? '#78350f'
        : enemy.archetype === 'arch_censor' || enemy.archetype === 'chrono_sentinel'
        ? '#3b0764'
        : enemy.archetype === 'eternal_archivist'
        ? '#581c87'
        : enemy.archetype === 'phantom_collector' || enemy.archetype === 'glitch_scribe'
        ? '#701a75'
        : enemy.archetype === 'gilded_automaton'
        ? '#a16207'
        : enemy.archetype === 'hell_imp' || enemy.archetype === 'cinder_drone'
        ? '#b91c1c'
        : enemy.archetype === 'sulfur_knight' || enemy.archetype === 'abyssal_juggernaut'
        ? '#450a0a'
        : enemy.archetype === 'contract_demon' || enemy.archetype === 'mammon_warden'
        ? '#7c2d12'
        : enemy.archetype === 'cerberus_hound' || enemy.archetype === 'infernal_engine'
        ? '#991b1b'
        : enemy.archetype === 'the_devil'
        ? '#450a0a'
        : '#7f1d1d'; // sovereign_engine

    const rimColor = enemy.pigment
      ? PIGMENT_CATALOG[enemy.pigment].color
      : enemy.isBoss
      ? '#fbbf24'
      : enemy.isElite
      ? '#e879f9'
      : '#94a3b8';

    // Base token circle
    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();

    // Archetype silhouette details
    this.drawEnemySilhouette(ctx, enemy, r, time);

    // Outer metallic ring
    ctx.strokeStyle = rimColor;
    ctx.lineWidth = enemy.isBoss ? 4 : enemy.isElite ? 3 : 2.2;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore(); // end squash

    // Intent mini-badge (top-right of token)
    const intentDmg = enemy.intent.damage;
    ctx.fillStyle = intentDmg > 0 ? '#991b1b' : '#4c1d95';
    ctx.strokeStyle = intentDmg > 0 ? '#fca5a5' : '#d8b4fe';
    ctx.lineWidth = 1.3;
    const badgeX = r * 0.72;
    const badgeY = -r * 0.72;
    ctx.beginPath();
    ctx.roundRect(badgeX - 15, badgeY - 9, 30, 18, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(intentDmg > 0 ? `⚔${intentDmg}` : enemy.intent.type === 'summon' ? '✦+' : '🛡+', badgeX, badgeY);

    // Pigment / Bleed status badge (top-left of enemy token)
    if (enemy.pigment) {
      const pig = PIGMENT_CATALOG[enemy.pigment];
      ctx.fillStyle = pig.color;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-r * 0.72, -r * 0.72, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.fillText(enemy.pigmentStacks > 1 ? `${enemy.pigmentStacks}` : '●', -r * 0.72, -r * 0.72 + 0.5);
    } else if (enemy.bleedStacks > 0) {
      ctx.fillStyle = '#e11d48';
      ctx.strokeStyle = '#fecdd3';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(-r * 0.72, -r * 0.72, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.fillText(`${enemy.bleedStacks}`, -r * 0.72, -r * 0.72 + 0.5);
    }

    // Crisp HP & Armor Bar under enemy
    const barW = Math.max(38, r * 1.9);
    const barH = enemy.isBoss ? 8 : 6;
    const barX = -barW * 0.5;
    const barY = r + 5;

    ctx.fillStyle = 'rgba(10, 8, 16, 0.85)';
    ctx.beginPath();
    ctx.roundRect(barX - 1, barY - 1, barW + 2, barH + 2, 4);
    ctx.fill();

    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);
    ctx.fillStyle = enemy.isBoss ? '#f97316' : '#ef4444';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * hpRatio, barH, 3);
    ctx.fill();

    // Armor overlay pip
    if (enemy.armor > 0) {
      const armorW = Math.min(barW, (enemy.armor / Math.max(1, enemy.maxHp * 0.5)) * barW);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(barX, barY, armorW, 2.5);
    }

    // HP text for bosses or inspected enemies
    if (enemy.isBoss || isInspected) {
      ctx.fillStyle = '#fef3c7';
      ctx.font = 'bold 10px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      const armorTxt = enemy.armor > 0 ? ` 🛡${enemy.armor}` : '';
      ctx.fillText(`${enemy.hp}/${enemy.maxHp}${armorTxt}`, 0, barY + barH + 2);
    }

    ctx.restore();
  }

  private drawEnemySilhouette(ctx: CanvasRenderingContext2D, enemy: EnemyEntity, r: number, time: number): void {
    ctx.save();
    switch (enemy.archetype) {
      case 'highwayman': {
        // Visored helm + diagonal halberd blade
        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(-r * 0.65, r * 0.55);
        ctx.lineTo(r * 0.65, -r * 0.55);
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.fillRect(-7, -4, 14, 4);
        break;
      }
      case 'steam_goblin': {
        // Brass boiler pack + glowing goggles
        ctx.fillStyle = '#d97706';
        ctx.beginPath();
        ctx.arc(0, 4, r * 0.48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-5, -4, 3.2, 0, Math.PI * 2);
        ctx.arc(5, -4, 3.2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'toll_juggernaut': {
        // Heavy iron portcullis grille + coin crown + twin steam stacks
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3;
        for (let x = -18; x <= 18; x += 9) {
          ctx.beginPath();
          ctx.moveTo(x, -16);
          ctx.lineTo(x, 16);
          ctx.stroke();
        }
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(-14, -8, 5, 0, Math.PI * 2);
        ctx.arc(14, -8, 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'signal_mage': {
        // Glowing Rune-Slate tablet + antenna dish
        ctx.fillStyle = '#38bdf8';
        ctx.fillRect(-7, -9, 14, 18);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-7, -9, 14, 18);
        break;
      }
      case 'drone_hawk': {
        // Swept brass wings
        ctx.fillStyle = '#5eead4';
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.7);
        ctx.lineTo(r * 0.8, r * 0.35);
        ctx.lineTo(0, r * 0.1);
        ctx.lineTo(-r * 0.8, r * 0.35);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'algorithmancer': {
        // Rotating hexagonal rune-matrix & all-seeing eye
        ctx.save();
        ctx.rotate(time * 1.2);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI * 2) / 6;
          if (i === 0) ctx.moveTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68);
          else ctx.lineTo(Math.cos(a) * r * 0.68, Math.sin(a) * r * 0.68);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, 0, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1e1b4b';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'mecha_guard': {
        // Plated shield & glowing red visor
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(-12, -12, 24, 24);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-8, -5, 16, 4);
        break;
      }
      case 'shield_node': {
        // Rotating crystal relay
        ctx.rotate(time * 2.4);
        ctx.strokeStyle = '#7dd3fc';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(-9, -9, 18, 18);
        ctx.fillStyle = '#e0f2fe';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'sovereign_engine': {
        // V-16 Boiler Pistons + Iron Crown + Glowing Furnace Core
        ctx.save();
        ctx.rotate(time * (enemy.phase >= 2 ? 2.8 : 0.9));
        ctx.strokeStyle = enemy.phase >= 2 ? '#fb923c' : '#fbbf24';
        ctx.lineWidth = 4;
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI * 2) / 8;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
          ctx.lineTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6));
          ctx.stroke();
        }
        ctx.restore();

        // Furnace core
        const coreGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
        coreGrad.addColorStop(0, '#ffffff');
        coreGrad.addColorStop(0.5, enemy.phase >= 2 ? '#fb923c' : '#f59e0b');
        coreGrad.addColorStop(1, '#991b1b');
        ctx.fillStyle = coreGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 19, 0, Math.PI * 2);
        ctx.fill();

        // Miniature Iron Crown silhouette
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.moveTo(-14, 6);
        ctx.lineTo(-10, -10);
        ctx.lineTo(-4, -1);
        ctx.lineTo(0, -13);
        ctx.lineTo(4, -1);
        ctx.lineTo(10, -10);
        ctx.lineTo(14, 6);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'magma_smith':
      case 'crucible_colossus': {
        ctx.fillStyle = '#fb923c';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        ctx.strokeRect(-r * 0.48, -r * 0.32, r * 0.96, r * 0.64);
        break;
      }
      case 'boiler_hound': {
        ctx.fillStyle = '#fdba74';
        ctx.beginPath();
        ctx.moveTo(0, -r * 0.65);
        ctx.lineTo(r * 0.55, r * 0.45);
        ctx.lineTo(-r * 0.55, r * 0.45);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case 'arch_censor':
      case 'chrono_sentinel': {
        ctx.rotate(time * 1.4);
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 2.4;
        ctx.strokeRect(-r * 0.48, -r * 0.48, r * 0.96, r * 0.96);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, 0, 5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'eternal_archivist': {
        // Cosmic Astrolabe & All-Seeing Eye of the Archive!
        ctx.save();
        ctx.rotate(time * (enemy.phase >= 2 ? 2.6 : 1.0));
        ctx.strokeStyle = '#e879f9';
        ctx.lineWidth = 3;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI * 2) / 6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
          ctx.lineTo(Math.cos(a) * (r - 5), Math.sin(a) * (r - 5));
          ctx.stroke();
        }
        ctx.restore();
        const eyeGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 20);
        eyeGrad.addColorStop(0, '#ffffff');
        eyeGrad.addColorStop(0.5, '#e879f9');
        eyeGrad.addColorStop(1, '#3b0764');
        ctx.fillStyle = eyeGrad;
        ctx.beginPath();
        ctx.arc(0, 0, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-3, -10, 6, 20);
        break;
      }
      case 'phantom_collector':
      case 'glitch_scribe':
      case 'gilded_automaton': {
        ctx.save();
        ctx.rotate(time * 2);
        ctx.strokeStyle = enemy.archetype === 'gilded_automaton' ? '#fde047' : '#f0abfc';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i * Math.PI * 2) / 5 - Math.PI / 2;
          const px = Math.cos(a) * r * 0.65;
          const py = Math.sin(a) * r * 0.65;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 7, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'hell_imp':
      case 'cinder_drone': {
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(-8, -6);
        ctx.lineTo(-14, -14);
        ctx.lineTo(-3, -10);
        ctx.closePath();
        ctx.moveTo(8, -6);
        ctx.lineTo(14, -14);
        ctx.lineTo(3, -10);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(-4, 0, 2.5, 0, Math.PI * 2);
        ctx.arc(4, 0, 2.5, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'sulfur_knight':
      case 'abyssal_juggernaut':
      case 'contract_demon': {
        ctx.strokeStyle = '#f97316';
        ctx.lineWidth = 2.6;
        ctx.strokeRect(-r * 0.48, -r * 0.48, r * 0.96, r * 0.96);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-8, -4, 16, 4);
        break;
      }
      case 'cerberus_hound':
      case 'mammon_warden':
      case 'infernal_engine': {
        ctx.save();
        ctx.rotate(time * 1.8);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 3.5;
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI * 2) / 6;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * 14, Math.sin(a) * 14);
          ctx.lineTo(Math.cos(a) * (r - 6), Math.sin(a) * (r - 6));
          ctx.stroke();
        }
        ctx.restore();
        ctx.fillStyle = '#f97316';
        ctx.beginPath();
        ctx.arc(0, 0, 15, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      case 'the_devil': {
        // LORD BRIMSTONE — THE DEVIL: Giant curved horns, blazing crown & fiery core!
        ctx.fillStyle = '#1f0909';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        // Left & Right Curved Demon Horns
        ctx.beginPath();
        ctx.moveTo(-16, -8);
        ctx.quadraticCurveTo(-38, -28, -22, -42);
        ctx.quadraticCurveTo(-24, -22, -8, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(16, -8);
        ctx.quadraticCurveTo(38, -28, 22, -42);
        ctx.quadraticCurveTo(24, -22, 8, -14);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Blazing Brimstone Core
        const core = ctx.createRadialGradient(0, 0, 3, 0, 0, 24);
        core.addColorStop(0, '#ffffff');
        core.addColorStop(0.45, '#ef4444');
        core.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = core;
        ctx.beginPath();
        ctx.arc(0, 2, 22, 0, Math.PI * 2);
        ctx.fill();

        // Glowing Slanted Devil Eyes
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.moveTo(-12, -4);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-10, 4);
        ctx.closePath();
        ctx.moveTo(12, -4);
        ctx.lineTo(4, 0);
        ctx.lineTo(10, 4);
        ctx.closePath();
        ctx.fill();
        break;
      }
    }
    ctx.restore();
  }

  private drawAfterimage(ctx: CanvasRenderingContext2D, img: AfterimageEntity, time: number): void {
    const pig = PIGMENT_CATALOG[img.pigment];
    const alpha = Math.min(1, img.life / img.maxLife);
    ctx.save();
    ctx.globalAlpha = alpha * 0.9;
    ctx.fillStyle = pig.color;
    ctx.shadowColor = pig.glow;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(img.x, img.y, img.radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(img.x, img.y, img.radius * (0.65 + Math.sin(time * 20) * 0.15), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  private drawShockwaves(ctx: CanvasRenderingContext2D, rings: ShockwaveRing[]): void {
    ctx.save();
    for (const ring of rings) {
      const t = 1 - ring.life / ring.maxLife;
      const r = ring.radius + (ring.maxRadius - ring.radius) * t;
      ctx.globalAlpha = Math.max(0, 1 - t);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = Math.max(1, ring.lineWidth * (1 - t * 0.7));
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawLightningArcs(ctx: CanvasRenderingContext2D, arcs: LightningArc[]): void {
    ctx.save();
    for (const arc of arcs) {
      const alpha = Math.max(0, arc.life / arc.maxLife);
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = arc.color;
      ctx.shadowColor = arc.color;
      ctx.shadowBlur = 12;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      arc.points.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
    ctx.save();
    for (const p of particles) {
      const alpha = Math.max(0, (p.life / p.maxLife) * p.alpha);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.glow) {
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
      } else {
        ctx.shadowBlur = 0;
      }

      if (p.shape === 'spark') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(Math.atan2(p.vy, p.vx));
        ctx.fillRect(-p.radius * 2, -p.radius * 0.45, p.radius * 4, p.radius * 0.9);
        ctx.restore();
      } else if (p.shape === 'shard') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation ?? 0);
        ctx.beginPath();
        ctx.moveTo(0, -p.radius * 1.4);
        ctx.lineTo(p.radius, 0);
        ctx.lineTo(0, p.radius * 1.4);
        ctx.lineTo(-p.radius, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.5, p.radius), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  private drawFloatingTexts(ctx: CanvasRenderingContext2D, texts: FloatingText[]): void {
    ctx.save();
    for (const t of texts) {
      const ratio = Math.max(0, t.life / t.maxLife);
      const pop = ratio > 0.8 ? 1 + (1 - ratio) * 2.2 : 1;
      const fontSize = Math.round((t.isCrit ? 22 : 16) * t.scale * pop);
      ctx.globalAlpha = Math.min(1, ratio * 1.8);
      ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(10, 8, 16, 0.92)';
      ctx.strokeText(t.text, t.x, t.y);

      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);

      if (t.subtext) {
        ctx.font = '800 10px system-ui, sans-serif';
        ctx.lineWidth = 3;
        ctx.strokeText(t.subtext, t.x, t.y + fontSize * 0.72);
        ctx.fillStyle = '#fef3c7';
        ctx.fillText(t.subtext, t.x, t.y + fontSize * 0.72);
      }
    }
    ctx.restore();
  }
}
