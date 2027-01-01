/**
 * Pet MBTI Sensory FX Module
 * Acoustic Web Audio SFX (wooden marimba, felt tap, paper whisper,
 * warm celesta/harp arpeggio, crystal wind-chime, confirmation chord, purr)
 * + Calm Botanical Ambient Canvas, Celebration/Heart Particles & Quiz Companion.
 */

const KEY_SFX = "pet_mbti_sfx_enabled_v1";
const KEY_VFX = "pet_mbti_vfx_enabled_v1";
const AMBIENT_COUNT = 18;
const MAX_BURST = 140;
const CHOICE_HZ = [523.25, 659.25, 783.99, 880.0]; // C5, E5, G5, A5
const REVEAL_HZ = [523.25, 659.25, 783.99, 987.77, 1174.66]; // C5-E5-G5-B5-D6
const CHIME_HZ = [783.99, 1174.66, 987.77]; // G5 -> D6 -> B5

const PALETTE = {
  petal: ["#fffdf7", "#faf1df", "#f4e6cc"],
  leaf: ["#4f8a77", "#6aa18e", "#87b7a6"],
  mote: ["#deb45a", "#ecd08b", "#d49b42"],
  star: ["#d8a445", "#e8c26f", "#f2dca0"],
  sage: ["#3b7a67", "#679e8b", "#92bfae"],
  heart: ["#d96b6b", "#e88d8d", "#f2a799"],
};

function readPref(key) {
  try {
    const raw = typeof window !== "undefined" && window.localStorage?.getItem(key);
    return raw === "true" ? true : (raw === "false" ? false : null);
  } catch (_) {
    return null;
  }
}

function writePref(key, value) {
  try {
    if (typeof window !== "undefined") window.localStorage?.setItem(key, value ? "true" : "false");
  } catch (_) {
    // Ignore storage quota or privacy-mode errors.
  }
}

function getMotionQuery() {
  try {
    return typeof window !== "undefined" && typeof window.matchMedia === "function"
      ? window.matchMedia("(prefers-reduced-motion: reduce)")
      : null;
  } catch (_) {
    return null;
  }
}

const clamp = (val, min, max) => Math.max(min, Math.min(max, val));
const rand = (min, max) => min + Math.random() * (max - min);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function rectsOverlap(ax, ay, aw, ah, bx, by, bw, bh) {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

/**
 * Acoustic Web Audio synthesizer for gentle botanical feedback & purr chimes.
 */
export class AmbientAudioSynth {
  /**
   * @param {object} [options]
   * @param {boolean} [options.enabled=true]
   * @param {MediaQueryList|null} [options.motionQuery=null]
   */
  constructor({ enabled = true, motionQuery = null } = {}) {
    this.enabled = Boolean(enabled);
    this.motionQuery = motionQuery;
    this.destroyed = false;
    this.audioCtx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
    this.hasUserGesture = false;
  }

  /** Record a trusted user gesture so Web Audio can unlock cleanly. */
  markGesture(ev) {
    if (!ev || ev.isTrusted !== false) this.hasUserGesture = true;
  }

  /** @returns {boolean} True when user activation allows audio playback. */
  hasActiveGesture() {
    if (this.hasUserGesture) return true;
    try {
      const ua = typeof navigator !== "undefined" ? navigator.userActivation : null;
      if (ua && (ua.hasBeenActive || ua.isActive)) {
        this.hasUserGesture = true;
        return true;
      }
    } catch (_) {
      // Ignore unavailable userActivation.
    }
    return false;
  }

  /** @returns {boolean} Current SFX enabled state. */
  isEnabled() {
    return this.enabled;
  }

  /** Update SFX enabled state and smoothly ramp master gain when active. */
  setEnabled(next) {
    this.enabled = Boolean(next);
    if (this.audioCtx && this.masterGain && this.audioCtx.state === "running") {
      try {
        this.masterGain.gain.setTargetAtTime(
          this.enabled ? 0.46 : 0.0001,
          this.audioCtx.currentTime,
          0.005
        );
      } catch (_) {
        // Ignore gain ramp errors.
      }
    }
    return this.enabled;
  }

  /** Lazily initialize or resume AudioContext and invoke `fn(ctx, dest)`. */
  withAudio(fn) {
    if (this.destroyed || !this.enabled || !this.hasActiveGesture()) return;
    const Ctor = typeof window !== "undefined"
      ? (window.AudioContext || window.webkitAudioContext)
      : null;
    if (!Ctor) return;

    if (!this.audioCtx && !this._initAudioContext(Ctor)) return;
    if (this.audioCtx.state === "closed") return;

    if (this.audioCtx.state === "suspended") {
      this.audioCtx.resume().then(() => {
        if (!this.destroyed && this.enabled && this.audioCtx?.state === "running") {
          fn(this.audioCtx, this.masterGain);
        }
      }).catch(() => {});
      return;
    }
    fn(this.audioCtx, this.masterGain);
  }

  _initAudioContext(Ctor) {
    try {
      const ctx = new Ctor();
      const t = ctx.currentTime;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.setValueAtTime(-16, t);
      comp.knee.setValueAtTime(18, t);
      comp.ratio.setValueAtTime(4, t);
      comp.attack.setValueAtTime(0.004, t);
      comp.release.setValueAtTime(0.18, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.46, t);
      gain.connect(comp);
      comp.connect(ctx.destination);

      this.audioCtx = ctx;
      this.masterGain = gain;
      return true;
    } catch (_) {
      this.audioCtx = null;
      return false;
    }
  }

  /** Synthesize a single warm low-passed plucked note with optional harmonic overtone. */
  pluck(ctx, dest, {
    freq, offset = 0, dur = 0.24, gain = 0.16, pan = 0,
    cutoff = 2000, harmRatio = 2, harmGain = 0.03, harmDur = 0.07, glideTo = 0,
  }) {
    const t0 = ctx.currentTime + offset;
    let target = dest;
    if (typeof ctx.createStereoPanner === "function") {
      const p = ctx.createStereoPanner();
      p.pan.setValueAtTime(clamp(pan, -0.6, 0.6), t0);
      p.connect(dest);
      target = p;
    }

    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(cutoff, t0);
    filter.Q.setValueAtTime(0.7, t0);
    filter.connect(target);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, t0);
    env.gain.linearRampToValueAtTime(gain, t0 + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    env.connect(filter);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (glideTo > 0) osc.frequency.exponentialRampToValueAtTime(glideTo, t0 + dur * 0.85);
    osc.connect(env);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);

    if (harmGain > 0 && harmRatio > 1) {
      const hEnv = ctx.createGain();
      hEnv.gain.setValueAtTime(0.0001, t0);
      hEnv.gain.linearRampToValueAtTime(harmGain, t0 + 0.005);
      hEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + harmDur);
      hEnv.connect(filter);

      const hOsc = ctx.createOscillator();
      hOsc.type = "triangle";
      hOsc.frequency.setValueAtTime(freq * harmRatio, t0);
      hOsc.connect(hEnv);
      hOsc.start(t0);
      hOsc.stop(t0 + harmDur + 0.02);
    }
  }

  /** Play a gentle marimba-like note scaled to choice index (0..3). */
  playChoice(intensity = 1) {
    const raw = Number.isFinite(Number(intensity)) ? Math.round(Number(intensity)) : 1;
    const idx = ((raw % 4) + 4) % 4;
    this.withAudio((ctx, dest) => this.pluck(ctx, dest, {
      freq: CHOICE_HZ[idx], dur: 0.22, gain: 0.16,
      pan: [-0.22, -0.07, 0.07, 0.22][idx], cutoff: 1750,
      harmRatio: 3, harmGain: 0.028, harmDur: 0.045,
    }));
  }

  /** Play a soft downward step-back tap. */
  playStepBack() {
    this.withAudio((ctx, dest) => this.pluck(ctx, dest, {
      freq: 293.66, glideTo: 262.0, dur: 0.12, gain: 0.14,
      pan: -0.1, cutoff: 920, harmRatio: 2, harmGain: 0.018, harmDur: 0.032,
    }));
  }

  /** Play a subtle paper-whisper + tap on tab switches. */
  playTabSwitch() {
    this.withAudio((ctx, dest) => {
      const t0 = ctx.currentTime;
      if (!this.noiseBuffer || this.noiseBuffer.sampleRate !== ctx.sampleRate) {
        const len = Math.floor(ctx.sampleRate * 0.09);
        this.noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
        const ch = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i += 1) ch[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const band = ctx.createBiquadFilter();
      band.type = "bandpass";
      band.frequency.setValueAtTime(1450, t0);
      band.Q.setValueAtTime(1.4, t0);
      const nEnv = ctx.createGain();
      nEnv.gain.setValueAtTime(0.0001, t0);
      nEnv.gain.linearRampToValueAtTime(0.032, t0 + 0.006);
      nEnv.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.065);
      src.connect(band);
      band.connect(nEnv);
      nEnv.connect(dest);
      src.start(t0);
      src.stop(t0 + 0.075);

      this.pluck(ctx, dest, {
        freq: 783.99, offset: 0.008, dur: 0.11, gain: 0.055,
        pan: 0.06, cutoff: 2100, harmGain: 0,
      });
    });
  }

  /** Play the ascending 5-note archetype reveal arpeggio. */
  playReveal() {
    const pans = [-0.24, -0.12, 0.0, 0.12, 0.24];
    this.withAudio((ctx, dest) => REVEAL_HZ.forEach((freq, i) => this.pluck(ctx, dest, {
      freq, offset: i * 0.072, dur: 0.72, gain: 0.125, pan: pans[i],
      cutoff: 2450, harmRatio: 2, harmGain: 0.028, harmDur: 0.2,
    })));
  }

  /** Play the 3-note crystal wind-chime for daily fortune draws. */
  playFortuneChime() {
    const pans = [-0.18, 0.18, 0.04];
    this.withAudio((ctx, dest) => CHIME_HZ.forEach((freq, i) => this.pluck(ctx, dest, {
      freq, offset: i * 0.088, dur: 0.85, gain: 0.105, pan: pans[i],
      cutoff: 2900, harmRatio: 2, harmGain: 0.022, harmDur: 0.36,
    })));
  }

  /** Play a warm two-note confirmation fifth chord. */
  playSuccess() {
    this.withAudio((ctx, dest) => {
      this.pluck(ctx, dest, {
        freq: 523.25, offset: 0, dur: 0.42, gain: 0.13,
        pan: -0.12, cutoff: 2200, harmRatio: 2, harmGain: 0.022, harmDur: 0.14,
      });
      this.pluck(ctx, dest, {
        freq: 783.99, offset: 0.065, dur: 0.52, gain: 0.135,
        pan: 0.12, cutoff: 2350, harmRatio: 2, harmGain: 0.024, harmDur: 0.16,
      });
    });
  }

  /** Play a low-passed harmonic pet purr + gentle rising chirp. */
  playPetPurr() {
    const reduced = Boolean(this.motionQuery && this.motionQuery.matches);
    this.withAudio((ctx, dest) => {
      const t0 = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(reduced ? 480 : 620, t0);
      filter.Q.setValueAtTime(0.65, t0);
      filter.connect(dest);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.0001, t0);
      env.gain.linearRampToValueAtTime(reduced ? 0.048 : 0.072, t0 + 0.045);
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + (reduced ? 0.28 : 0.38));
      env.connect(filter);

      const purrOsc = ctx.createOscillator();
      purrOsc.type = "sine";
      purrOsc.frequency.setValueAtTime(130.81, t0);
      purrOsc.frequency.linearRampToValueAtTime(146.83, t0 + 0.24);
      purrOsc.connect(env);

      if (!reduced) {
        const lfoGain = ctx.createGain();
        lfoGain.gain.setValueAtTime(0.022, t0);
        lfoGain.connect(env.gain);
        const lfoOsc = ctx.createOscillator();
        lfoOsc.type = "sine";
        lfoOsc.frequency.setValueAtTime(22, t0);
        lfoOsc.connect(lfoGain);
        lfoOsc.start(t0);
        lfoOsc.stop(t0 + 0.4);
      }

      purrOsc.start(t0);
      purrOsc.stop(t0 + 0.4);

      this.pluck(ctx, dest, {
        freq: 523.25,
        glideTo: reduced ? 587.33 : 659.25,
        offset: 0.055,
        dur: reduced ? 0.16 : 0.2,
        gain: reduced ? 0.045 : 0.068,
        pan: 0.04,
        cutoff: 1550,
        harmRatio: 2,
        harmGain: reduced ? 0.008 : 0.014,
        harmDur: 0.08,
      });
    });
  }

  /** Close the AudioContext and release references. */
  destroy() {
    this.destroyed = true;
    if (this.audioCtx && this.audioCtx.state !== "closed") {
      this.audioCtx.close().catch(() => {});
    }
    this.audioCtx = null;
    this.masterGain = null;
    this.noiseBuffer = null;
  }
}

/**
 * Ambient botanical canvas particle renderer and celebration/heart burst emitter.
 */
export class ParticleCanvasRenderer {
  /**
   * @param {object} [options]
   * @param {HTMLCanvasElement|null} [options.canvas=null]
   * @param {boolean} [options.enabled=true]
   */
  constructor({ canvas = null, enabled = true } = {}) {
    this.canvas = canvas;
    this.ctx2d = canvas && typeof canvas.getContext === "function"
      ? canvas.getContext("2d", { alpha: true })
      : null;
    this.enabled = Boolean(enabled);
    this.destroyed = false;
    this.viewW = 0;
    this.viewH = 0;
    this.rafId = 0;
    this.lastTs = 0;
    this.ambient = [];
    this.bursts = [];
    this.resizeObs = null;

    this._onFrame = (now) => this.stepFrame(now);
    if (this.canvas && typeof ResizeObserver === "function") {
      this.resizeObs = new ResizeObserver(() => {
        if (!this.destroyed && this.enabled) this.syncCanvasSize();
      });
      this.resizeObs.observe(this.canvas);
    }
    if (this.enabled && this.ctx2d) this.startLoop();
  }

  /** @returns {boolean} Current VFX enabled state. */
  isEnabled() {
    return this.enabled;
  }

  /** Toggle canvas animation loop on or off cleanly. */
  setEnabled(next) {
    this.enabled = Boolean(next);
    if (this.enabled) this.startLoop();
    else this.stopLoop(true);
    return this.enabled;
  }

  /** Sync backing canvas dimensions to CSS layout size & DPR (capped at 2.0). */
  syncCanvasSize() {
    if (!this.canvas || !this.ctx2d || typeof window === "undefined") return;
    const w = this.canvas.clientWidth || window.innerWidth || 0;
    const h = this.canvas.clientHeight || window.innerHeight || 0;
    if (w <= 0 || h <= 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2.0);
    this.viewW = w;
    this.viewH = h;
    const tw = Math.round(w * dpr);
    const th = Math.round(h * dpr);
    if (this.canvas.width !== tw || this.canvas.height !== th) {
      this.canvas.width = tw;
      this.canvas.height = th;
    }
    this.ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Clear the entire particle canvas safely across transforms. */
  clearCanvas() {
    if (!this.ctx2d || !this.canvas) return;
    this.ctx2d.save();
    this.ctx2d.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx2d.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx2d.restore();
  }

  makeAmbient(randomY) {
    const w = this.viewW || (typeof window !== "undefined" ? window.innerWidth : 1024);
    const h = this.viewH || (typeof window !== "undefined" ? window.innerHeight : 768);
    const r = Math.random();
    const kind = r < 0.42 ? "petal" : (r < 0.72 ? "leaf" : "mote");
    return {
      kind,
      x: rand(0, w),
      y: randomY ? rand(0, h) : rand(-32, -8),
      vx: rand(-5, 9),
      vy: kind === "mote" ? rand(8, 16) : rand(12, 23),
      size: kind === "mote" ? rand(2.4, 4.6) : rand(5.5, 9.5),
      angle: rand(0, Math.PI * 2),
      spin: rand(-0.45, 0.45),
      swayAmp: rand(6, 16),
      swayFreq: rand(0.45, 0.95),
      phase: rand(0, Math.PI * 2),
      alpha: rand(0.15, 0.31),
      color: pick(PALETTE[kind]),
    };
  }

  drawParticle(p, alpha) {
    const ctx = this.ctx2d;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.angle);
    ctx.globalAlpha = alpha;

    if (p.kind === "petal") this._drawPetal(ctx, p.size, p.color);
    else if (p.kind === "leaf" || p.kind === "sage") this._drawLeaf(ctx, p.size, p.color, alpha);
    else if (p.kind === "heart") this._drawHeart(ctx, p.size, p.color);
    else if (p.kind === "star") this._drawStar(ctx, p.size, p.color);
    else this._drawMote(ctx, p.size, p.color);

    ctx.restore();
  }

  _drawPetal(ctx, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.72);
    ctx.bezierCurveTo(s * 0.56, -s * 0.42, s * 0.48, s * 0.5, 0, s * 0.75);
    ctx.bezierCurveTo(-s * 0.48, s * 0.5, -s * 0.56, -s * 0.42, 0, -s * 0.72);
    ctx.fill();
  }

  _drawLeaf(ctx, s, color, alpha) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.82);
    ctx.quadraticCurveTo(s * 0.55, 0, 0, s * 0.82);
    ctx.quadraticCurveTo(-s * 0.55, 0, 0, -s * 0.82);
    ctx.fill();
    ctx.globalAlpha = alpha * 0.65;
    ctx.strokeStyle = "#f9f4eb";
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.55);
    ctx.lineTo(0, s * 0.62);
    ctx.stroke();
  }

  _drawHeart(ctx, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.82);
    ctx.bezierCurveTo(-s * 1.05, s * 0.16, -s * 1.02, -s * 0.72, 0, -s * 0.28);
    ctx.bezierCurveTo(s * 1.02, -s * 0.72, s * 1.05, s * 0.16, 0, s * 0.82);
    ctx.closePath();
    ctx.fill();
  }

  _drawStar(ctx, s, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 8; i += 1) {
      const rad = i % 2 === 0 ? s : s * 0.36;
      const a = (i * Math.PI) / 4;
      const px = Math.cos(a) * rad;
      const py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  _drawMote(ctx, s, color) {
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.45);
    grad.addColorStop(0, color);
    grad.addColorStop(1, "rgba(236, 208, 139, 0)");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.45, 0, Math.PI * 2);
    ctx.fill();
  }

  stepFrame(now) {
    this.rafId = 0;
    if (
      this.destroyed ||
      !this.enabled ||
      !this.ctx2d ||
      (typeof document !== "undefined" && document.hidden)
    ) {
      return;
    }

    if (!this.lastTs) this.lastTs = now;
    const dt = clamp((now - this.lastTs) / 1000, 0.001, 0.05);
    this.lastTs = now;

    if (this.viewW === 0 || this.viewH === 0) this.syncCanvasSize();
    this.clearCanvas();

    const tSec = now * 0.001;
    this._stepAmbient(dt, tSec);
    this._stepBursts(dt, tSec);

    this.rafId = requestAnimationFrame(this._onFrame);
  }

  _stepAmbient(dt, tSec) {
    const w = this.viewW;
    const h = this.viewH;
    for (let i = 0; i < this.ambient.length; i += 1) {
      const p = this.ambient[i];
      p.x += p.vx * dt + Math.sin(tSec * p.swayFreq + p.phase) * p.swayAmp * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
      if (p.y > h + 24) {
        p.y = -18;
        p.x = rand(0, w);
      }
      if (p.x < -28) p.x = w + 20;
      else if (p.x > w + 28) p.x = -20;

      const rawAlpha = p.kind === "mote"
        ? p.alpha * (0.82 + 0.18 * Math.sin(tSec * 1.4 + p.phase))
        : p.alpha;
      this.drawParticle(p, clamp(rawAlpha, 0.14, 0.32));
    }
  }

  _stepBursts(dt, tSec) {
    if (this.bursts.length === 0) return;
    const h = this.viewH;
    const drag = Math.pow(0.42, dt);
    let writeIdx = 0;
    for (let i = 0; i < this.bursts.length; i += 1) {
      const b = this.bursts[i];
      b.life += dt;
      if (b.life >= b.maxLife || b.y > h + 40) continue;
      b.vx *= drag;
      b.vy = b.vy * drag + b.gravity * dt;
      b.x += b.vx * dt + Math.sin(tSec * 3.2 + b.phase) * 14 * dt;
      b.y += b.vy * dt;
      b.angle += b.spin * dt;
      const prog = b.life / b.maxLife;
      const fade = prog < 0.15 ? prog / 0.15 : Math.max(0, 1 - (prog - 0.15) / 0.85);
      this.drawParticle(b, b.alpha * fade);
      this.bursts[writeIdx] = b;
      writeIdx += 1;
    }
    this.bursts.length = writeIdx;
  }

  /** Start the RAF rendering loop if enabled and page is visible. */
  startLoop() {
    if (this.destroyed || !this.enabled || !this.ctx2d || this.rafId) return;
    if (typeof document !== "undefined" && document.hidden) return;
    this.syncCanvasSize();
    if (this.ambient.length === 0) {
      for (let i = 0; i < AMBIENT_COUNT; i += 1) this.ambient.push(this.makeAmbient(true));
    }
    this.lastTs = 0;
    this.rafId = requestAnimationFrame(this._onFrame);
  }

  /** Stop the RAF loop and optionally clear the canvas and burst queue. */
  stopLoop(clear = false) {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.lastTs = 0;
    if (clear) {
      this.bursts = [];
      this.clearCanvas();
    }
  }

  _emitBurst(originX, originY, defaultYRatio, count, buildParticle) {
    if (this.destroyed || !this.enabled || !this.ctx2d) return;
    this.syncCanvasSize();
    const w = this.viewW || (typeof window !== "undefined" ? window.innerWidth : 1024);
    const h = this.viewH || (typeof window !== "undefined" ? window.innerHeight : 768);
    const ox = Number.isFinite(originX) ? originX : w * 0.5;
    const oy = Number.isFinite(originY) ? originY : h * defaultYRatio;

    for (let i = 0; i < count; i += 1) {
      this.bursts.push(buildParticle(i, ox, oy));
    }
    if (this.bursts.length > MAX_BURST) {
      this.bursts.splice(0, this.bursts.length - MAX_BURST);
    }
    this.startLoop();
  }

  /** Emit 32 botanical celebration petals, stars, and sage leaves. */
  burstCelebrate(originX, originY) {
    const kinds = ["petal", "petal", "star", "sage"];
    this._emitBurst(originX, originY, 0.36, 32, (i, ox, oy) => {
      const kind = kinds[i % 4];
      const ang = rand(-Math.PI * 0.92, -Math.PI * 0.08);
      const spd = rand(95, 245);
      return {
        kind,
        x: ox + rand(-26, 26),
        y: oy + rand(-14, 14),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(10, 45),
        gravity: rand(145, 205),
        size: kind === "star" ? rand(5.2, 8.2) : rand(6.2, 10.2),
        angle: rand(0, Math.PI * 2),
        spin: rand(-3.2, 3.2),
        phase: rand(0, Math.PI * 2),
        alpha: rand(0.62, 0.88),
        color: pick(PALETTE[kind]),
        life: 0,
        maxLife: rand(1.8, 2.7),
      };
    });
  }

  /** Emit 24 floating bezier hearts and golden sparkles around the quiz companion. */
  burstHearts(originX, originY) {
    this._emitBurst(originX, originY, 0.5, 24, (i, ox, oy) => {
      const isSparkle = i % 4 === 3;
      const kind = isSparkle ? (i % 8 === 3 ? "star" : "mote") : "heart";
      const ang = rand(-Math.PI * 0.88, -Math.PI * 0.12);
      const spd = isSparkle ? rand(85, 190) : rand(75, 165);
      return {
        kind,
        x: ox + rand(-18, 18),
        y: oy + rand(-12, 10),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - rand(14, 38),
        gravity: isSparkle ? rand(48, 86) : rand(26, 54),
        size: isSparkle ? rand(3.6, 6.2) : rand(6.4, 10.6),
        angle: isSparkle ? rand(0, Math.PI * 2) : rand(-0.28, 0.28),
        spin: isSparkle ? rand(-2.2, 2.2) : rand(-0.55, 0.55),
        phase: rand(0, Math.PI * 2),
        alpha: isSparkle ? rand(0.68, 0.92) : rand(0.74, 0.94),
        color: pick(PALETTE[kind]),
        life: 0,
        maxLife: isSparkle ? rand(1.3, 2.0) : rand(1.65, 2.45),
      };
    });
  }

  /** Tear down RAF loop, observers, and particle buffers. */
  destroy() {
    this.destroyed = true;
    this.stopLoop(true);
    if (this.resizeObs) {
      this.resizeObs.disconnect();
      this.resizeObs = null;
    }
    this.ambient = [];
  }
}

/**
 * Create a unified sensory controller for Pet MBTI Web Audio SFX and botanical VFX.
 * @param {object} [options]
 * @param {HTMLCanvasElement|null} [options.canvas]
 * @param {(state: { sfxEnabled: boolean, vfxEnabled: boolean }) => void} [options.onStateChange]
 */
export function createSensoryController({ canvas = null, onStateChange } = {}) {
  const motionQuery = getMotionQuery();
  const storedSfx = readPref(KEY_SFX);
  const storedVfx = readPref(KEY_VFX);

  let sfxEnabled = storedSfx !== null ? storedSfx : false;
  let vfxEnabled = storedVfx !== null ? storedVfx : false;
  let hasStoredVfx = storedVfx !== null;
  let destroyed = false;

  const synth = new AmbientAudioSynth({ enabled: sfxEnabled, motionQuery });
  const particles = new ParticleCanvasRenderer({ canvas, enabled: vfxEnabled });

  function notify() {
    if (typeof onStateChange !== "function") return;
    try {
      onStateChange({ sfxEnabled, vfxEnabled });
    } catch (_) {
      // Keep controller resilient if UI listener throws.
    }
  }

  function setSfxEnabled(next) {
    const val = Boolean(next);
    const changed = sfxEnabled !== val;
    sfxEnabled = synth.setEnabled(val);
    writePref(KEY_SFX, sfxEnabled);
    if (changed) notify();
    return sfxEnabled;
  }

  function setVfxEnabled(next) {
    const val = Boolean(next);
    hasStoredVfx = true;
    const changed = vfxEnabled !== val;
    vfxEnabled = particles.setEnabled(val);
    writePref(KEY_VFX, vfxEnabled);
    if (changed) notify();
    return vfxEnabled;
  }

  const markGesture = (ev) => synth.markGesture(ev);
  const onVisibility = () => {
    if (destroyed) return;
    if (document.hidden) particles.stopLoop(false);
    else if (vfxEnabled) particles.startLoop();
  };
  const onResize = () => {
    if (!destroyed && vfxEnabled) particles.syncCanvasSize();
  };
  const onMotionChange = (ev) => {
    if (destroyed || hasStoredVfx) return;
    if (ev.matches && vfxEnabled) {
      vfxEnabled = particles.setEnabled(false);
      notify();
    }
  };

  if (typeof window !== "undefined") {
    const opts = { capture: true, passive: true };
    window.addEventListener("pointerdown", markGesture, opts);
    window.addEventListener("keydown", markGesture, opts);
    window.addEventListener("touchstart", markGesture, opts);
    window.addEventListener("click", markGesture, opts);
    window.addEventListener("resize", onResize, { passive: true });
  }
  if (typeof document !== "undefined") {
    document.addEventListener("visibilitychange", onVisibility);
  }
  if (motionQuery && typeof motionQuery.addEventListener === "function") {
    motionQuery.addEventListener("change", onMotionChange);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    particles.destroy();
    synth.destroy();
    if (typeof window !== "undefined") {
      const opts = { capture: true };
      window.removeEventListener("pointerdown", markGesture, opts);
      window.removeEventListener("keydown", markGesture, opts);
      window.removeEventListener("touchstart", markGesture, opts);
      window.removeEventListener("click", markGesture, opts);
      window.removeEventListener("resize", onResize);
    }
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", onVisibility);
    }
    if (motionQuery && typeof motionQuery.removeEventListener === "function") {
      motionQuery.removeEventListener("change", onMotionChange);
    }
  }

  return {
    isSfxEnabled: () => sfxEnabled,
    isVfxEnabled: () => vfxEnabled,
    setSfxEnabled,
    setVfxEnabled,
    toggleSfx: () => setSfxEnabled(!sfxEnabled),
    toggleVfx: () => setVfxEnabled(!vfxEnabled),
    playChoice: (intensity) => synth.playChoice(intensity),
    playStepBack: () => synth.playStepBack(),
    playTabSwitch: () => synth.playTabSwitch(),
    playReveal: () => synth.playReveal(),
    playFortuneChime: () => synth.playFortuneChime(),
    playSuccess: () => synth.playSuccess(),
    playPetPurr: () => synth.playPetPurr(),
    burstCelebrate: (x, y) => particles.burstCelebrate(x, y),
    burstHearts: (x, y) => particles.burstHearts(x, y),
    destroy,
  };
}

/**
 * Spring/LERP quiz companion orbit controller that keeps clear of `.quiz-card`,
 * edge-docks on viewports `< 720px` or `prefers-reduced-motion`, yields opacity
 * near quiz options, and triggers purr + heart burst + cheer bubble on click.
 *
 * CSS class hooks:
 * - containerEl: .is-active, .is-docked, .is-reduced-motion, .is-yielding
 * - buttonEl: .is-yielding, .is-bouncing, .is-pulse
 * - bubbleEl: .is-visible
 */
export class CompanionOrbitTracker {
  /**
   * @param {object} options
   * @param {HTMLElement} options.containerEl
   * @param {HTMLElement} options.buttonEl
   * @param {HTMLElement|null} [options.bubbleEl=null]
   * @param {ReturnType<typeof createSensoryController>|null} [options.sensory=null]
   * @param {() => string} [options.getCheerText]
   * @param {() => boolean} [options.isQuizActive]
   */
  constructor({
    containerEl,
    buttonEl,
    bubbleEl = null,
    sensory = null,
    getCheerText = null,
    isQuizActive = null,
  }) {
    this.containerEl = containerEl;
    this.buttonEl = buttonEl;
    this.bubbleEl = bubbleEl;
    this.sensory = sensory;
    this.getCheerText = getCheerText;
    this.isQuizActive = isQuizActive;

    this.motionQuery = getMotionQuery();
    this.reducedMotion = Boolean(this.motionQuery && this.motionQuery.matches);
    this.destroyed = false;
    this.rafId = 0;
    this.lastTs = 0;
    this.bubbleTimer = 0;
    this.bounceTimer = 0;
    this.obs = null;

    this.pointerX = window.innerWidth * 0.78;
    this.pointerY = window.innerHeight * 0.72;
    this.hasPointer = false;
    this.lastMoveTs = 0;
    this.pointerHoverBtn = false;
    this.pointerNearQuiz = false;
    this.curX = 0;
    this.curY = 0;
    this.velX = 0;
    this.velY = 0;
    this.targetX = 0;
    this.targetY = 0;
    this.initializedPos = false;

    this.containerEl.style.pointerEvents = "none";
    this.buttonEl.style.pointerEvents = "auto";

    this._onFrame = (now) => this.step(now);
    this._onPointerMove = (ev) => this.handlePointerMove(ev);
    this._onButtonClick = (ev) => this.handleButtonClick(ev);
    this._onPointerEnter = () => {
      this.pointerHoverBtn = true;
      this.updateYielding();
    };
    this._onPointerLeave = () => {
      this.pointerHoverBtn = false;
      this.updateYielding();
    };
    this._onResize = () => {
      if (!this.destroyed && this.checkActive()) this.sync();
    };
    this._onVisibility = () => {
      if (this.destroyed) return;
      if (document.hidden) this.stopAnim();
      else this.sync();
    };
    this._onMotionChange = (ev) => {
      this.reducedMotion = Boolean(ev && ev.matches);
      if (!this.destroyed) this.sync();
    };

    this._bindEvents();
    this.sync();
  }

  checkActive() {
    return typeof this.isQuizActive === "function" ? Boolean(this.isQuizActive()) : true;
  }

  getSpriteSize() {
    return {
      w: this.buttonEl.offsetWidth || 64,
      h: this.buttonEl.offsetHeight || 64,
    };
  }

  getQuizCardRect() {
    if (typeof document === "undefined") return null;
    const card = document.querySelector("#oracle-quiz .quiz-card") || document.querySelector(".quiz-card");
    if (!card) return null;
    const r = card.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  }

  computeDockPos(vw, vh, sw, sh, cardRect) {
    const pad = vw < 720 ? 14 : 22;
    const candidates = [
      { x: vw - sw - pad, y: vh - sh - pad },
      { x: vw - sw - pad, y: pad + 72 },
      { x: pad, y: vh - sh - pad },
    ];
    if (!cardRect) return candidates[0];
    const cPad = 14;
    for (const c of candidates) {
      if (!rectsOverlap(
        c.x, c.y, sw, sh,
        cardRect.left - cPad, cardRect.top - cPad,
        cardRect.width + cPad * 2, cardRect.height + cPad * 2
      )) {
        return c;
      }
    }
    return candidates[0];
  }

  pushClearOfCard(x, y, sw, sh, vw, vh, cardRect) {
    const pad = 26;
    const cx = clamp(x, 16, vw - sw - 16);
    const cy = clamp(y, 76, vh - sh - 16);
    if (!cardRect) return { x: cx, y: cy };

    const left = cardRect.left - pad;
    const right = cardRect.right + pad;
    const top = cardRect.top - pad;
    const bottom = cardRect.bottom + pad;
    if (!rectsOverlap(cx, cy, sw, sh, left, top, right - left, bottom - top)) {
      return { x: cx, y: cy };
    }

    const opts = [];
    if (right + sw + 16 <= vw) opts.push({ x: right, y: cy });
    if (left - sw - 16 >= 0) opts.push({ x: left - sw, y: cy });
    if (bottom + sh + 16 <= vh) opts.push({ x: cx, y: bottom });
    if (top - sh - 76 >= 0) opts.push({ x: cx, y: top - sh });
    if (opts.length === 0) return this.computeDockPos(vw, vh, sw, sh, cardRect);

    let best = opts[0];
    let bestDist = Infinity;
    for (const o of opts) {
      const ox = clamp(o.x, 16, vw - sw - 16);
      const oy = clamp(o.y, 76, vh - sh - 16);
      const d = Math.hypot(ox - cx, oy - cy);
      if (d < bestDist) {
        bestDist = d;
        best = { x: ox, y: oy };
      }
    }
    return best;
  }

  computeTarget(now) {
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 768;
    const { w: sw, h: sh } = this.getSpriteSize();
    const cardRect = this.getQuizCardRect();
    const isNarrow = vw < 720;

    this.containerEl.classList.toggle("is-docked", isNarrow || this.reducedMotion);
    this.containerEl.classList.toggle("is-reduced-motion", this.reducedMotion);

    if (isNarrow || this.reducedMotion || !this.hasPointer) {
      return this.computeDockPos(vw, vh, sw, sh, cardRect);
    }

    const tSec = now * 0.001;
    const idle = now - this.lastMoveTs > 2200;
    const wideOrbit = idle || this.pointerNearQuiz;
    const orbitR = wideOrbit
      ? 268 + Math.sin(tSec * 0.75) * 16
      : 194 + Math.sin(tSec * 0.95) * 16;

    const refCx = cardRect ? cardRect.left + cardRect.width * 0.5 : vw * 0.5;
    const refCy = cardRect ? cardRect.top + cardRect.height * 0.5 : vh * 0.5;
    let dx = this.curX + sw * 0.5 - this.pointerX;
    let dy = this.curY + sh * 0.5 - this.pointerY;
    if (Math.hypot(dx, dy) < 12) {
      dx = this.pointerX >= refCx ? 1 : -1;
      dy = this.pointerY >= refCy ? 0.55 : -0.45;
    }
    const ang = Math.atan2(dy, dx);
    const rawX = this.pointerX + Math.cos(ang) * orbitR - sw * 0.5;
    const rawY = this.pointerY + Math.sin(ang) * orbitR - sh * 0.5;
    return this.pushClearOfCard(rawX, rawY, sw, sh, vw, vh, cardRect);
  }

  applyTransform(x, y, floatY = 0) {
    const cRect = this.containerEl.getBoundingClientRect();
    const lx = x - cRect.left;
    const ly = y - cRect.top + floatY;
    this.buttonEl.style.transform = `translate3d(${lx.toFixed(1)}px, ${ly.toFixed(1)}px, 0)`;

    if (this.bubbleEl && !this.buttonEl.contains(this.bubbleEl)) {
      const vw = window.innerWidth || 1024;
      const vh = window.innerHeight || 768;
      const { w: sw, h: sh } = this.getSpriteSize();
      const bw = Math.min(this.bubbleEl.offsetWidth || 156, Math.max(120, vw - 24));
      const bh = this.bubbleEl.offsetHeight || 38;
      const bx = clamp(x + sw * 0.5 - bw * 0.5, 12, Math.max(12, vw - bw - 12)) - cRect.left;
      const preferredY = y - bh - 10 + floatY;
      const rawBy = preferredY < 72 ? y + sh + 10 + floatY : preferredY;
      const by = clamp(rawBy, 72, Math.max(72, vh - bh - 12)) - cRect.top;
      this.bubbleEl.style.transform = `translate3d(${bx.toFixed(1)}px, ${by.toFixed(1)}px, 0)`;
    }
  }

  updateYielding() {
    const { w: sw, h: sh } = this.getSpriteSize();
    const distToSprite = this.hasPointer
      ? Math.hypot(this.pointerX - (this.curX + sw * 0.5), this.pointerY - (this.curY + sh * 0.5))
      : 999;
    const shouldYield = !this.pointerHoverBtn && (this.pointerNearQuiz || distToSprite < 145);
    this.containerEl.classList.toggle("is-yielding", shouldYield);
    this.buttonEl.classList.toggle("is-yielding", shouldYield);
  }

  step(now) {
    this.rafId = 0;
    if (
      this.destroyed ||
      !this.checkActive() ||
      (typeof document !== "undefined" && document.hidden)
    ) {
      return;
    }

    if (!this.lastTs) this.lastTs = now;
    const dt = clamp((now - this.lastTs) / 1000, 0.001, 0.05);
    this.lastTs = now;

    const next = this.computeTarget(now);
    this.targetX = next.x;
    this.targetY = next.y;

    if (!this.initializedPos || this.reducedMotion) {
      this.curX = this.targetX;
      this.curY = this.targetY;
      this.velX = 0;
      this.velY = 0;
      this.initializedPos = true;
      this.applyTransform(this.curX, this.curY, 0);
      this.updateYielding();
      if (!this.reducedMotion) this.rafId = requestAnimationFrame(this._onFrame);
      return;
    }

    const stiffness = 14;
    const damping = 7.4;
    const ax = (this.targetX - this.curX) * stiffness - this.velX * damping;
    const ay = (this.targetY - this.curY) * stiffness - this.velY * damping;
    this.velX += ax * dt;
    this.velY += ay * dt;
    this.curX += this.velX * dt;
    this.curY += this.velY * dt;
    const vwClamp = window.innerWidth || 1024;
    const vhClamp = window.innerHeight || 768;
    const szClamp = this.getSpriteSize();
    this.curX = clamp(this.curX, 12, Math.max(12, vwClamp - szClamp.w - 12));
    this.curY = clamp(this.curY, 72, Math.max(72, vhClamp - szClamp.h - 12));

    const floatY = Math.sin(now * 0.0022) * 3.5;
    this.applyTransform(this.curX, this.curY, floatY);
    this.updateYielding();
    this.rafId = requestAnimationFrame(this._onFrame);
  }

  startAnim() {
    if (this.destroyed || this.rafId || !this.checkActive()) return;
    if (typeof document !== "undefined" && document.hidden) return;
    this.lastTs = 0;
    this.rafId = requestAnimationFrame(this._onFrame);
  }

  stopAnim() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.lastTs = 0;
  }

  /** Synchronize visibility, dock state, and animation loop with active quiz state. */
  sync() {
    if (this.destroyed) return;
    const active = this.checkActive();
    this.containerEl.classList.toggle("is-active", active);
    if (!active) {
      this.stopAnim();
      this.initializedPos = false;
      this.containerEl.classList.remove("is-yielding");
      this.buttonEl.classList.remove("is-yielding");
      if (this.bubbleEl) this.bubbleEl.classList.remove("is-visible");
      return;
    }
    const next = this.computeTarget(performance.now());
    if (!this.initializedPos || this.reducedMotion) {
      this.curX = next.x;
      this.curY = next.y;
      this.initializedPos = true;
    }
    this.applyTransform(this.curX, this.curY, 0);
    this.updateYielding();
    if (!this.reducedMotion) this.startAnim();
  }

  /** Display a timed cheer bubble above the companion button. */
  showCheer(text) {
    if (!this.bubbleEl || !text) return;
    this.bubbleEl.textContent = String(text);
    this.bubbleEl.classList.add("is-visible");
    this.applyTransform(this.curX, this.curY, 0);
    if (this.bubbleTimer) clearTimeout(this.bubbleTimer);
    this.bubbleTimer = setTimeout(() => {
      if (!this.destroyed && this.bubbleEl) this.bubbleEl.classList.remove("is-visible");
    }, 2200);
  }

  handlePointerMove(ev) {
    if (this.destroyed || !this.checkActive() || ev.pointerType === "touch") return;
    this.pointerX = ev.clientX;
    this.pointerY = ev.clientY;
    this.hasPointer = true;
    this.lastMoveTs = performance.now();

    const target = ev.target;
    this.pointerHoverBtn = Boolean(target && this.buttonEl.contains(target));
    const cardRect = this.getQuizCardRect();
    const nearInteractive = Boolean(
      target && !this.pointerHoverBtn && typeof target.closest === "function" &&
      target.closest(".quiz-option-btn, .quiz-options, .quiz-question, .quiz-footer button")
    );
    const insideCard = Boolean(
      cardRect &&
      this.pointerX >= cardRect.left - 20 && this.pointerX <= cardRect.right + 20 &&
      this.pointerY >= cardRect.top - 20 && this.pointerY <= cardRect.bottom + 20
    );
    this.pointerNearQuiz = !this.pointerHoverBtn && (nearInteractive || insideCard);
    this.updateYielding();
    if (!this.reducedMotion && !this.rafId) this.startAnim();
  }

  handleButtonClick(ev) {
    if (this.destroyed) return;
    if (ev && typeof ev.stopPropagation === "function") ev.stopPropagation();
    if (this.sensory && typeof this.sensory.playPetPurr === "function") {
      this.sensory.playPetPurr();
    }

    const rect = this.buttonEl.getBoundingClientRect();
    if (this.sensory && typeof this.sensory.burstHearts === "function") {
      this.sensory.burstHearts(rect.left + rect.width * 0.5, rect.top + rect.height * 0.45);
    }

    const msg = typeof this.getCheerText === "function" ? this.getCheerText() : "";
    if (msg) this.showCheer(msg);

    const cls = this.reducedMotion ? "is-pulse" : "is-bouncing";
    this.buttonEl.classList.remove("is-bouncing", "is-pulse");
    void this.buttonEl.offsetWidth;
    this.buttonEl.classList.add(cls);
    if (this.bounceTimer) clearTimeout(this.bounceTimer);
    this.bounceTimer = setTimeout(() => {
      if (!this.destroyed) this.buttonEl.classList.remove("is-bouncing", "is-pulse");
    }, 460);
  }

  _bindEvents() {
    window.addEventListener("pointermove", this._onPointerMove, { passive: true });
    window.addEventListener("resize", this._onResize, { passive: true });
    this.buttonEl.addEventListener("click", this._onButtonClick);
    this.buttonEl.addEventListener("pointerenter", this._onPointerEnter);
    this.buttonEl.addEventListener("pointerleave", this._onPointerLeave);
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", this._onVisibility);
    }
    if (this.motionQuery && typeof this.motionQuery.addEventListener === "function") {
      this.motionQuery.addEventListener("change", this._onMotionChange);
    }
    if (typeof MutationObserver === "function" && this.containerEl.parentElement) {
      this.obs = new MutationObserver(() => this.sync());
      this.obs.observe(this.containerEl.parentElement, {
        attributes: true,
        attributeFilter: ["class"],
      });
    }
  }

  /** Remove all listeners, cancel timers/animations, and clear state classes. */
  destroy() {
    if (this.destroyed) return;
    this.destroyed = true;
    this.stopAnim();
    if (this.bubbleTimer) clearTimeout(this.bubbleTimer);
    if (this.bounceTimer) clearTimeout(this.bounceTimer);
    if (this.obs) {
      this.obs.disconnect();
      this.obs = null;
    }
    window.removeEventListener("pointermove", this._onPointerMove);
    window.removeEventListener("resize", this._onResize);
    this.buttonEl.removeEventListener("click", this._onButtonClick);
    this.buttonEl.removeEventListener("pointerenter", this._onPointerEnter);
    this.buttonEl.removeEventListener("pointerleave", this._onPointerLeave);
    if (typeof document !== "undefined") {
      document.removeEventListener("visibilitychange", this._onVisibility);
    }
    if (this.motionQuery && typeof this.motionQuery.removeEventListener === "function") {
      this.motionQuery.removeEventListener("change", this._onMotionChange);
    }
    this.containerEl.classList.remove("is-active", "is-docked", "is-reduced-motion", "is-yielding");
    this.buttonEl.classList.remove("is-yielding", "is-bouncing", "is-pulse");
    if (this.bubbleEl) this.bubbleEl.classList.remove("is-visible");
  }
}

/**
 * Create a non-intrusive interactive quiz companion mascot that gently tracks
 * the pointer at a wide standoff orbit while staying clear of quiz cards.
 *
 * CSS class hooks:
 * - containerEl: .is-active, .is-docked, .is-reduced-motion, .is-yielding
 * - buttonEl: .is-yielding, .is-bouncing, .is-pulse
 * - bubbleEl: .is-visible
 *
 * @param {object} options
 * @param {HTMLElement|null} options.containerEl
 * @param {HTMLElement|null} options.buttonEl
 * @param {HTMLElement|null} [options.bubbleEl]
 * @param {ReturnType<typeof createSensoryController>|null} [options.sensory]
 * @param {() => string} [options.getCheerText]
 * @param {() => boolean} [options.isQuizActive]
 */
export function createQuizCompanion({
  containerEl,
  buttonEl,
  bubbleEl = null,
  sensory = null,
  getCheerText,
  isQuizActive,
} = {}) {
  if (!containerEl || !buttonEl || typeof window === "undefined") {
    return { sync() {}, showCheer() {}, destroy() {} };
  }
  const tracker = new CompanionOrbitTracker({
    containerEl,
    buttonEl,
    bubbleEl,
    sensory,
    getCheerText,
    isQuizActive,
  });
  return {
    sync: () => tracker.sync(),
    showCheer: (text) => tracker.showCheer(text),
    destroy: () => tracker.destroy(),
  };
}
