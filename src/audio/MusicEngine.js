/**
 * MusicEngine: Procedural Dynamic Adventure Music Generator
 * Generates an energetic, rhythmic jungle chase soundtrack with tribal drums,
 * pulsating bass, and mystic arpeggios tuned to each biome.
 */

import { Storage } from '../core/Storage.js';

class MusicEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.bpm = 128;
    this.step = 0;
    this.timerId = null;
    this.currentBiome = 'jungle';

    // Biome pitch scales (frequencies in Hz)
    this.scales = {
      jungle: [220, 261.63, 293.66, 329.63, 392.00, 440], // A Minor pentatonic
      temple: [196, 233.08, 261.63, 293.66, 349.23, 392], // G Minor exotic
      cave:   [174.61, 207.65, 233.08, 261.63, 311.13, 349.23], // F Minor crystal
      lava:   [146.83, 174.61, 196.00, 220.00, 261.63, 293.66], // D Phrygian fire
      sky:    [261.63, 293.66, 329.63, 392.00, 440.00, 523.25]  // C Major ethereal
    };
  }

  init() {
    if (this.ctx) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();

      const vol = Storage.get('settings')?.musicVolume ?? 0.7;
      this.masterGain.gain.setValueAtTime(vol * 0.45, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
    } catch (e) {
      console.warn('MusicEngine AudioContext init failed:', e);
    }
  }

  start() {
    if (this.isPlaying) return;
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    this.isPlaying = true;
    this.step = 0;
    this.scheduleNextBeat();
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
  }

  setVolume(volume) {
    if (!this.ctx || !this.masterGain) return;
    const clamped = Math.max(0, Math.min(1, volume));
    this.masterGain.gain.setTargetAtTime(clamped * 0.45, this.ctx.currentTime, 0.05);
  }

  setBiome(biomeId) {
    if (this.scales[biomeId]) {
      this.currentBiome = biomeId;
    }
  }

  setSpeed(speedMultiplier) {
    // Dynamically adjust music tempo between 120 and 150 BPM
    const targetBpm = 120 + Math.min(30, (speedMultiplier - 1.0) * 35);
    this.bpm = targetBpm;
  }

  scheduleNextBeat() {
    if (!this.isPlaying || !this.ctx) return;

    const secondsPerBeat = 60 / this.bpm;
    const sixteenth = secondsPerBeat / 4;
    const now = this.ctx.currentTime;

    this.playStep(now, this.step);

    this.step = (this.step + 1) % 32;

    this.timerId = setTimeout(() => {
      this.scheduleNextBeat();
    }, sixteenth * 1000);
  }

  playStep(time, stepIndex) {
    // 1. Tribal Kick on beats 0, 4, 8, 12, 16, 20, 24, 28 + offbeat fills
    if (stepIndex % 4 === 0 || (stepIndex % 16 === 14 && Math.random() > 0.4)) {
      this.triggerKick(time, stepIndex % 8 === 0 ? 0.7 : 0.45);
    }

    // 2. Snare/Tom on beats 4, 12, 20, 28
    if (stepIndex % 8 === 4) {
      this.triggerSnare(time);
    } else if (stepIndex % 4 === 2 && Math.random() > 0.5) {
      this.triggerTom(time, 180);
    }

    // 3. Shaker / Hi-Hat on every other 16th note
    if (stepIndex % 2 === 0) {
      this.triggerHihat(time, stepIndex % 4 === 2 ? 0.18 : 0.08);
    }

    // 4. Bass pulse on 16th groove
    if (stepIndex % 4 === 0 || stepIndex % 4 === 3) {
      this.triggerBass(time, stepIndex);
    }

    // 5. Melodic Arp Notes
    if (stepIndex % 2 === 1 && Math.random() > 0.25) {
      this.triggerArp(time, stepIndex);
    }
  }

  triggerKick(time, volume = 0.6) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(130, time);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.15);

    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.18);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.18);
  }

  triggerSnare(time) {
    // Noise snap
    const bufferSize = this.ctx.sampleRate * 0.1;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1200;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.35, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(time);
    noise.stop(time + 0.12);

    // Body tone
    const osc = this.ctx.createOscillator();
    const toneGain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, time);
    osc.frequency.exponentialRampToValueAtTime(80, time + 0.08);

    toneGain.gain.setValueAtTime(0.3, time);
    toneGain.gain.exponentialRampToValueAtTime(0.001, time + 0.08);

    osc.connect(toneGain);
    toneGain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.08);
  }

  triggerTom(time, pitch) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(pitch, time);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.4, time + 0.14);

    gain.gain.setValueAtTime(0.25, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.14);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(time);
    osc.stop(time + 0.14);
  }

  triggerHihat(time, volume = 0.1) {
    const bufferSize = this.ctx.sampleRate * 0.04;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6500;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(volume, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.04);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    noise.start(time);
    noise.stop(time + 0.04);
  }

  triggerBass(time, stepIndex) {
    const scale = this.scales[this.currentBiome] || this.scales.jungle;
    const root = scale[0] * 0.5; // Sub-octave
    const note = (stepIndex % 8 === 0) ? root : (stepIndex % 16 === 12 ? scale[2] * 0.5 : root * 1.33);

    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(note, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, time);
    filter.frequency.exponentialRampToValueAtTime(100, time + 0.2);

    gain.gain.setValueAtTime(0.28, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.22);
  }

  triggerArp(time, stepIndex) {
    const scale = this.scales[this.currentBiome] || this.scales.jungle;
    const noteIdx = (stepIndex * 3) % scale.length;
    const freq = scale[noteIdx];

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq * 2, time); // 1 octave up

    gain.gain.setValueAtTime(0.12, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + 0.15);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(time);
    osc.stop(time + 0.15);
  }
}

export const Music = new MusicEngine();
