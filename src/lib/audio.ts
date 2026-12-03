'use client';

let ctx: AudioContext | null = null;
let sfxVolume = 0.6;
let sfxMuted = false;

export function setAudioConfig(volume: number, muted: boolean) {
  sfxVolume = Math.max(0, Math.min(1, volume));
  sfxMuted = muted;
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined' || sfxMuted || sfxVolume <= 0) return null;
  if (!ctx) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function tone(freq: number, dur: number, type: OscillatorType = 'square', delay = 0, gainScale = 0.12) {
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime + delay;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  const v = Math.max(0.001, gainScale * sfxVolume);
  gain.gain.setValueAtTime(v, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export function playClick() {
  tone(640, 0.045, 'square', 0, 0.06);
}

export function playHint() {
  tone(523.25, 0.08, 'triangle', 0, 0.11);
  tone(783.99, 0.11, 'triangle', 0.07, 0.1);
}

export function playCorrect() {
  tone(523.25, 0.08, 'square', 0, 0.1);
  tone(659.25, 0.09, 'square', 0.065, 0.1);
  tone(783.99, 0.14, 'square', 0.13, 0.1);
}

export function playWrong() {
  tone(220, 0.11, 'sawtooth', 0, 0.1);
  tone(165, 0.18, 'sawtooth', 0.09, 0.1);
}

export function playVictory() {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => tone(n, i === 3 ? 0.28 : 0.1, 'square', i * 0.085, 0.11));
}

export function playAchievement() {
  const notes = [659.25, 783.99, 987.77, 1318.51];
  notes.forEach((n, i) => tone(n, i === 3 ? 0.34 : 0.09, 'triangle', i * 0.075, 0.14));
}
