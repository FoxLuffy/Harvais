import type { HeroId, PigmentType } from '../game/types';

// Pentatonic combo frequencies (C5 up through E7)
const PENTATONIC = [
  523.25, 587.33, 659.25, 783.99, 880.0,
  1046.5, 1174.66, 1318.51, 1567.98, 1760.0,
  2093.0, 2349.32,
];

class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;

  // Continuous aim charge nodes
  private aimOsc: OscillatorNode | null = null;
  private aimOsc2: OscillatorNode | null = null;
  private aimGain: GainNode | null = null;
  private aimFilter: BiquadFilterNode | null = null;
  private aimHero: HeroId | null = null;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) this.stopAimCharge();
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    if (this.muted) return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.buildNoiseBuffer();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private buildNoiseBuffer(): void {
    if (!this.ctx) return;
    const length = this.ctx.sampleRate * 1.2;
    const buf = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
  }

  private ensureReady(): AudioContext | null {
    if (this.muted) return null;
    if (!this.ctx) this.unlock();
    if (!this.ctx || this.ctx.state !== 'running') return null;
    return this.ctx;
  }

  public updateAimCharge(heroId: HeroId, ratio: number): void {
    const ctx = this.ensureReady();
    if (!ctx) return;
    const clamped = Math.max(0.02, Math.min(1, ratio));

    if (!this.aimOsc || this.aimHero !== heroId) {
      this.stopAimCharge();
      this.aimHero = heroId;

      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      if (heroId === 'harv') {
        // Rumbling Iron-Steed engine rev
        osc1.type = 'sawtooth';
        osc2.type = 'square';
        filter.type = 'lowpass';
        filter.frequency.value = 260;
        filter.Q.value = 3.5;
        osc1.frequency.value = 54;
        osc2.frequency.value = 108;
      } else if (heroId === 'lil') {
        // Agile feral foxlet whistle-growl
        osc1.type = 'triangle';
        osc2.type = 'sine';
        filter.type = 'bandpass';
        filter.frequency.value = 1150;
        filter.Q.value = 2.6;
        osc1.frequency.value = 480;
        osc2.frequency.value = 720;
      } else {
        // Shimmering Chromamancer crystalline chime swell
        osc1.type = 'sine';
        osc2.type = 'triangle';
        filter.type = 'bandpass';
        filter.frequency.value = 920;
        filter.Q.value = 2.0;
        osc1.frequency.value = 392;
        osc2.frequency.value = 588;
      }

      gain.gain.value = 0.001;
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();

      this.aimOsc = osc1;
      this.aimOsc2 = osc2;
      this.aimFilter = filter;
      this.aimGain = gain;
    }

    const now = ctx.currentTime;
    if (heroId === 'harv') {
      const baseFreq = 52 + clamped * 92;
      this.aimOsc.frequency.setTargetAtTime(baseFreq, now, 0.03);
      this.aimOsc2?.frequency.setTargetAtTime(baseFreq * 1.5, now, 0.03);
      this.aimFilter?.frequency.setTargetAtTime(220 + clamped * 760, now, 0.03);
      this.aimGain?.gain.setTargetAtTime(0.035 + clamped * 0.045, now, 0.04);
    } else if (heroId === 'lil') {
      const baseFreq = 460 + clamped * 520;
      this.aimOsc.frequency.setTargetAtTime(baseFreq, now, 0.03);
      this.aimOsc2?.frequency.setTargetAtTime(baseFreq * 1.33, now, 0.03);
      this.aimFilter?.frequency.setTargetAtTime(900 + clamped * 1700, now, 0.03);
      this.aimGain?.gain.setTargetAtTime(0.026 + clamped * 0.04, now, 0.04);
    } else {
      const baseFreq = 360 + clamped * 440;
      this.aimOsc.frequency.setTargetAtTime(baseFreq, now, 0.03);
      this.aimOsc2?.frequency.setTargetAtTime(baseFreq * 1.498, now, 0.03);
      this.aimFilter?.frequency.setTargetAtTime(700 + clamped * 1600, now, 0.03);
      this.aimGain?.gain.setTargetAtTime(0.028 + clamped * 0.04, now, 0.04);
    }
  }

  public stopAimCharge(): void {
    if (this.aimGain && this.ctx) {
      try {
        this.aimGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.02);
      } catch {
        // ignore
      }
    }
    const o1 = this.aimOsc;
    const o2 = this.aimOsc2;
    this.aimOsc = null;
    this.aimOsc2 = null;
    this.aimGain = null;
    this.aimFilter = null;
    this.aimHero = null;
    if (o1 || o2) {
      setTimeout(() => {
        try { o1?.stop(); o1?.disconnect(); } catch { /* noop */ }
        try { o2?.stop(); o2?.disconnect(); } catch { /* noop */ }
      }, 65);
    }
  }

  public playLaunch(heroId: HeroId, tagTeam: boolean): void {
    this.stopAimCharge();
    const ctx = this.ensureReady();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (heroId === 'harv') {
      // Engine burst + exhaust bark
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(160, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.24);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);

      this.playNoiseBurst(0.18, 650, 'bandpass', 0.12);
    } else if (heroId === 'lil') {
      // Zippy foxlet yip-dash!
      this.playTone(620, 1280, 0.14, 'triangle', 0.08);
      this.playTone(940, 1520, 0.12, 'sine', 0.06, 0.035);
      this.playNoiseBurst(0.11, 1800, 'highpass', 0.07);
    } else {
      // Crystalline chime whoosh
      const freqs = [523.25, 783.99, 1046.5];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + idx * 0.03);
        osc.frequency.exponentialRampToValueAtTime(f * 1.25, now + idx * 0.03 + 0.16);
        gain.gain.setValueAtTime(0.075, now + idx * 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.03 + 0.18);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + idx * 0.03);
        osc.stop(now + idx * 0.03 + 0.2);
      });
    }

    if (tagTeam) {
      this.playTone(880, 1318.5, 0.18, 'sine', 0.07, 0.04);
    }
  }

  public playBounce(comboIndex: number, isPrism = false): void {
    const ctx = this.ensureReady();
    if (!ctx) return;
    const freq = PENTATONIC[Math.min(comboIndex, PENTATONIC.length - 1)];
    this.playTone(freq, freq * (isPrism ? 1.5 : 1.06), isPrism ? 0.16 : 0.09, isPrism ? 'triangle' : 'sine', 0.08);
    if (isPrism) {
      this.playTone(freq * 2, freq * 2.5, 0.2, 'sine', 0.045, 0.02);
    }
  }

  public playHit(heavy: boolean, crit: boolean, comboIndex: number): void {
    const ctx = this.ensureReady();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Punchy low impact
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = heavy ? 'triangle' : 'sine';
    osc.frequency.setValueAtTime(heavy ? 185 : 240, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + (heavy ? 0.15 : 0.09));
    gain.gain.setValueAtTime(heavy ? 0.18 : 0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.16 : 0.1));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);

    // Combo harmonic ping
    const pingFreq = PENTATONIC[Math.min(comboIndex, PENTATONIC.length - 1)];
    this.playTone(pingFreq, pingFreq * 1.12, 0.09, 'triangle', 0.06);

    if (crit) {
      this.playTone(1318.5, 1975.5, 0.18, 'sawtooth', 0.055);
      this.playNoiseBurst(0.08, 2200, 'highpass', 0.07);
    }
  }

  public playResonance(harvHitAis: boolean): void {
    const ctx = this.ensureReady();
    if (!ctx) return;
    const chord = harvHitAis ? [261.63, 392.0, 523.25, 783.99] : [293.66, 440.0, 587.33, 880.0];
    chord.forEach((f, idx) => {
      this.playTone(f, f * 1.25, 0.36, idx % 2 === 0 ? 'triangle' : 'sine', 0.085, idx * 0.025);
    });
    this.playNoiseBurst(0.14, 1400, 'bandpass', 0.08);
  }

  public playPigmentSplash(pigment: PigmentType): void {
    const pitchMap: Record<PigmentType, number> = {
      crimson: 420,
      cobalt: 680,
      amber: 560,
      viridian: 340,
      violet: 480,
      obsidian: 260,
    };
    const f = pitchMap[pigment];
    this.playTone(f * 1.4, f * 0.7, 0.11, 'sine', 0.065);
    this.playNoiseBurst(0.09, f * 2.2, 'bandpass', 0.06);
  }

  public playExplosion(): void {
    const ctx = this.ensureReady();
    if (!ctx) return;
    this.playTone(130, 32, 0.32, 'sawtooth', 0.16);
    this.playNoiseBurst(0.32, 420, 'lowpass', 0.18);
  }

  public playLightning(): void {
    const ctx = this.ensureReady();
    if (!ctx) return;
    this.playTone(1600, 420, 0.11, 'sawtooth', 0.07);
    this.playNoiseBurst(0.12, 3000, 'highpass', 0.1);
  }

  public playTeleport(): void {
    this.playTone(320, 1180, 0.16, 'sine', 0.08);
    this.playTone(980, 440, 0.14, 'triangle', 0.06, 0.05);
  }

  public playPeaBounce(): void {
    this.playTone(440, 880, 0.12, 'triangle', 0.095);
    this.playTone(660, 1320, 0.16, 'sine', 0.085, 0.03);
    this.playTone(990, 1760, 0.18, 'triangle', 0.06, 0.06);
  }

  public playEnemyAttack(): void {
    this.playTone(210, 95, 0.22, 'sawtooth', 0.12);
    this.playNoiseBurst(0.14, 800, 'bandpass', 0.1);
  }

  public playEnemyDefeat(): void {
    this.playTone(330, 660, 0.12, 'triangle', 0.08);
    this.playTone(523.25, 1046.5, 0.16, 'sine', 0.07, 0.05);
  }

  public playStageClear(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, n, 0.24, 'triangle', 0.09, i * 0.08);
    });
  }

  public playVictory(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.02, 0.34, i % 2 === 0 ? 'triangle' : 'sine', 0.09, i * 0.09);
    });
  }

  public playDefeat(): void {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => {
      this.playTone(n, n * 0.96, 0.32, 'sawtooth', 0.065, i * 0.13);
    });
  }

  public playUiClick(): void {
    this.playTone(620, 440, 0.055, 'triangle', 0.06);
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0
  ): void {
    const ctx = this.ensureReady();
    if (!ctx) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
    gain.gain.setValueAtTime(volume, t0);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  private playNoiseBurst(
    duration: number,
    filterFreq: number,
    filterType: BiquadFilterType,
    volume: number
  ): void {
    const ctx = this.ensureReady();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }
}

export const sfx = new SoundEngine();
