/**
 * Procedural Web Audio API Sound Engine (Zero External Audio Files)
 * ----------------------------------------------------------------
 * Lazily initializes AudioContext on first user interaction.
 * All sounds are synthesized via oscillators, noise buffers, and BiquadFilters.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;
    this.brownBuffer = null;
    this.fanNodes = null;
    this.fanLevel = 0; // 0 = OFF, 1 = LOW, 2 = HIGH
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this._buildNoiseBuffers();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _buildNoiseBuffers() {
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;
    const len = sr * 2;

    // White noise buffer
    const white = this.ctx.createBuffer(1, len, sr);
    const wData = white.getChannelData(0);
    for (let i = 0; i < len; i++) {
      wData[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = white;

    // Brown noise buffer for smooth fan hum
    const brown = this.ctx.createBuffer(1, len, sr);
    const bData = brown.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < len; i++) {
      const r = Math.random() * 2 - 1;
      bData[i] = (lastOut + 0.025 * r) / 1.025;
      lastOut = bData[i];
      bData[i] *= 3.2;
    }
    this.brownBuffer = brown;
  }

  isMuted() {
    return this.muted;
  }

  setMuted(nextMuted) {
    this.muted = Boolean(nextMuted);
    this._syncFanAudio();
    return this.muted;
  }

  toggleMute() {
    this.ensureContext();
    return this.setMuted(!this.muted);
  }

  _ready() {
    if (this.muted) return null;
    return this.ensureContext();
  }

  /**
   * Crisp mechanical switch / relay / lamp click
   */
  playSwitchClick() {
    const ctx = this._ready();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // Bandpass click transient
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1950, now);
    filter.Q.setValueAtTime(2.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.035);

    // Subtle mechanical thud
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.028);

    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.08, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);

    osc.connect(oGain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.032);
  }

  /**
   * Soft rotary click for Multimeter dial or Potentiometer
   */
  playDialClick() {
    const ctx = this._ready();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1300, now);
    filter.Q.setValueAtTime(3.0, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.085, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.022);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.025);
  }

  /**
   * Ultra-soft probe tick on hover (only fires after AudioContext has been unlocked by a click)
   */
  playProbeTick() {
    if (this.muted || !this.ctx || this.ctx.state !== 'running' || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2100, now);
    filter.Q.setValueAtTime(3.5, now);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.028, now);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.016);

    src.connect(filter).connect(gain).connect(this.ctx.destination);
    src.start(now);
    src.stop(now + 0.018);
  }

  /**
   * Classic short 2.4 kHz continuity beep
   */
  playContinuityBeep() {
    const ctx = this._ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(2400, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(4200, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.012);
    gain.gain.setValueAtTime(0.04, now + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.19);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /**
   * Oscilloscope waveform pulse tone matching waveform type
   */
  playScopePulse(modeId = 'sine') {
    const ctx = this._ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const waveMap = {
      sine: { type: 'sine', freq: 440 },
      square: { type: 'square', freq: 520 },
      pwm: { type: 'sawtooth', freq: 620 },
      triangle: { type: 'triangle', freq: 390 },
    };
    const cfg = waveMap[modeId] || waveMap.sine;
    osc.type = cfg.type;
    osc.frequency.setValueAtTime(cfg.freq, now);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.036, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.13);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  }

  /**
   * DC Power Supply relay clack + transformer hum shift
   */
  playPsuStep(volts = 5.0) {
    this.playSwitchClick();
    const ctx = this._ready();
    if (!ctx || volts <= 0) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    const baseFreq = volts >= 12 ? 180 : volts >= 5 ? 135 : 105;
    osc.frequency.setValueAtTime(baseFreq * 0.85, now);
    osc.frequency.linearRampToValueAtTime(baseFreq, now + 0.06);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.19);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /**
   * Gentle filtered white-noise flux sizzle (~1.5s) on Soldering Iron heat
   */
  playSolderSizzle() {
    const ctx = this._ready();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(3100, now);
    hp.frequency.linearRampToValueAtTime(2200, now + 1.45);
    hp.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.048, now + 0.08);
    gain.gain.setValueAtTime(0.04, now + 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.5);

    src.connect(hp).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + 1.55);
  }

  /**
   * Continuous brown-noise hum for Fume Extractor (0=OFF, 1=LOW, 2=HIGH)
   */
  setFanLevel(level) {
    this.fanLevel = level;
    if (level > 0) this.ensureContext();
    this._syncFanAudio();
  }

  _syncFanAudio() {
    if (!this.ctx || !this.brownBuffer) return;
    const now = this.ctx.currentTime;
    const active = !this.muted && this.fanLevel > 0;

    if (active && !this.fanNodes) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.brownBuffer;
      src.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(180, now);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);

      src.connect(filter).connect(gain).connect(this.ctx.destination);
      src.start(now);
      this.fanNodes = { src, filter, gain };
    }

    if (this.fanNodes) {
      const targetGain = active ? (this.fanLevel === 2 ? 0.048 : 0.022) : 0.0001;
      const targetFreq = this.fanLevel === 2 ? 290 : 165;
      this.fanNodes.filter.frequency.setTargetAtTime(targetFreq, now, 0.12);
      this.fanNodes.gain.gain.setTargetAtTime(targetGain, now, 0.14);

      if (!active) {
        const nodesToStop = this.fanNodes;
        this.fanNodes = null;
        setTimeout(() => {
          try {
            nodesToStop.src.stop();
            nodesToStop.src.disconnect();
          } catch {
            // ignore already stopped
          }
        }, 350);
      }
    }
  }

  /**
   * Short metallic slide (Caliper) or snap (Wire Strippers)
   */
  playToolSnap(kind = 'snap') {
    const ctx = this._ready();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    if (kind === 'slide') {
      filter.frequency.setValueAtTime(2200, now);
      filter.frequency.exponentialRampToValueAtTime(3400, now + 0.09);
      filter.Q.setValueAtTime(3.2, now);
    } else {
      filter.frequency.setValueAtTime(2900, now);
      filter.Q.setValueAtTime(2.6, now);
    }

    const gain = ctx.createGain();
    const dur = kind === 'slide' ? 0.11 : 0.045;
    gain.gain.setValueAtTime(kind === 'slide' ? 0.055 : 0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.01);
  }

  /**
   * Playful, subtle 2-tone micro-servo chirp for DIY Hardware Bot
   */
  playBotChirp() {
    const ctx = this._ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    [
      { freq: 640, start: 0, dur: 0.055 },
      { freq: 960, start: 0.065, dur: 0.07 },
    ].forEach((n) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      osc.frequency.exponentialRampToValueAtTime(n.freq * 1.12, now + n.start + n.dur);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.linearRampToValueAtTime(0.042, now + n.start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + n.start + n.dur);

      osc.connect(gain).connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.01);
    });
  }

  /**
   * Burst of mechanical keyboard clicks + soft confirmation sine chime (Laptop)
   */
  playLaptopTyping() {
    const ctx = this._ready();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const offsets = [0, 0.055, 0.115, 0.165, 0.225];
    offsets.forEach((off, idx) => {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2400 + idx * 140, now + off);
      filter.Q.setValueAtTime(3.2, now + off);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.08, now + off);
      gain.gain.exponentialRampToValueAtTime(0.001, now + off + 0.024);

      src.connect(filter).connect(gain).connect(ctx.destination);
      src.start(now + off);
      src.stop(now + off + 0.028);
    });

    // Soft confirmation chime
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046, now + 0.28);
    osc.frequency.setValueAtTime(1318, now + 0.36);

    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.001, now + 0.28);
    cGain.gain.linearRampToValueAtTime(0.036, now + 0.30);
    cGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.52);

    osc.connect(cGain).connect(ctx.destination);
    osc.start(now + 0.28);
    osc.stop(now + 0.54);
  }

  /**
   * Smoothly swept filtered micro-servo whirr (Robotic Arm)
   */
  playRoboticServo() {
    const ctx = this._ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.linearRampToValueAtTime(280, now + 0.22);
    osc.frequency.linearRampToValueAtTime(195, now + 0.48);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(620, now);
    filter.frequency.linearRampToValueAtTime(980, now + 0.24);
    filter.Q.setValueAtTime(2.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.038, now + 0.04);
    gain.gain.setValueAtTime(0.035, now + 0.36);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.52);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.55);
  }

  /**
   * Pitched brushless ESC motor whirr / ramp-up when cycling Bench Drone motors
   */
  playDroneMotor(motorIdx = 0) {
    const ctx = this._ready();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    const targetFreq = 310 + motorIdx * 42;
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(targetFreq, now + 0.28);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(680, now);
    filter.Q.setValueAtTime(1.8, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.42);

    osc.connect(filter).connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.44);
  }

  /**
   * Very soft low-pass air whoosh when zooming into a component
   */
  playZoomWhoosh() {
    const ctx = this._ready();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(190, now + 0.24);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.038, now + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.25);

    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.26);
  }
}

export const soundEngine = new SoundEngine();
