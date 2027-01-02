import { isAudioMuted } from '../../shared/utils/audio';

let petCtx: AudioContext | null = null;

function getPetCtx(): AudioContext | null {
  if (typeof window === 'undefined' || isAudioMuted()) return null;
  if (!petCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) petCtx = new Ctx();
  }
  if (petCtx && petCtx.state === 'suspended') {
    petCtx.resume().catch(() => {});
  }
  return petCtx;
}

function playNoiseBurst(duration: number, filterFreq: number, volume = 0.08, delay = 0) {
  const ctx = getPetCtx();
  if (!ctx) return;
  const sampleRate = ctx.sampleRate;
  const length = Math.max(1, Math.floor(sampleRate * duration));
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.sin((i / length) * Math.PI);
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(filterFreq, ctx.currentTime + delay);
  filter.Q.setValueAtTime(1.5, ctx.currentTime + delay);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, ctx.currentTime + delay);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(ctx.currentTime + delay);
}

function playGlide(
  startFreq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.14,
  delay = 0
) {
  const ctx = getPetCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);

  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const petSfx = {
  /** Soft expressive cat meow (rising then falling formant glide) */
  meow: () => {
    const ctx = getPetCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const formant = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(490, now);
    osc.frequency.exponentialRampToValueAtTime(790, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.46);

    formant.type = 'bandpass';
    formant.frequency.setValueAtTime(1150, now);
    formant.frequency.exponentialRampToValueAtTime(1750, now + 0.15);
    formant.frequency.exponentialRampToValueAtTime(920, now + 0.46);
    formant.Q.setValueAtTime(3.2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);

    osc.connect(formant);
    formant.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.5);
  },

  /** Soft cozy cat purr (amplitude-modulated low triangle wave) */ (amplitude-modulated low triangle wave) */
  purr: () => {
    const ctx = getPetCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const outGain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(112, now);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(24, now);
    lfoGain.gain.setValueAtTime(0.06, now);

    outGain.gain.setValueAtTime(0.001, now);
    outGain.gain.linearRampToValueAtTime(0.09, now + 0.1);
    outGain.gain.linearRampToValueAtTime(0.001, now + 0.65);

    lfo.connect(lfoGain);
    lfoGain.connect(outGain.gain);
    osc.connect(outGain);
    outGain.connect(ctx.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + 0.68);
    lfo.stop(now + 0.68);
  },

  /** Crunchy kibble munching */
  crunch: () => {
    playNoiseBurst(0.07, 1600, 0.14, 0);
    playNoiseBurst(0.07, 2100, 0.12, 0.16);
    playNoiseBurst(0.08, 1800, 0.13, 0.34);
  },

  /** Scratching sand in the litter box */
  litterScratch: () => {
    playNoiseBurst(0.11, 2400, 0.1, 0);
    playNoiseBurst(0.11, 2800, 0.1, 0.16);
    playNoiseBurst(0.12, 2200, 0.09, 0.32);
  },

  /** Cute splash / plop for litter choice */
  litterAction: (kind: 'poop' | 'pee') => {
    if (kind === 'poop') {
      playGlide(260, 110, 0.14, 'sine', 0.14, 0);
      playGlide(180, 340, 0.1, 'triangle', 0.1, 0.14);
    } else {
      playNoiseBurst(0.32, 1200, 0.09, 0);
      playGlide(520, 740, 0.18, 'sine', 0.06, 0.08);
    }
  },

  /** Toy mouse squeak */
  squeak: () => {
    playGlide(980, 1680, 0.09, 'sine', 0.11, 0);
    playGlide(1150, 1820, 0.09, 'sine', 0.1, 0.11);
  },

  /** Bouncy ball boing / jump */
  boing: () => {
    playGlide(260, 640, 0.16, 'triangle', 0.15, 0);
  },

  /** Bowling pin knock */
  pinHit: () => {
    playGlide(620, 280, 0.08, 'triangle', 0.14, 0);
    playNoiseBurst(0.06, 1900, 0.12, 0.01);
  },

  /** Catching a star / fish in a dream */
  starCatch: () => {
    playGlide(660, 990, 0.1, 'triangle', 0.13, 0);
    playGlide(990, 1320, 0.14, 'sine', 0.12, 0.08);
  },

  /** Soft music-box lullaby notes for sleep */
  lullaby: () => {
    const notes = [523.25, 659.25, 783.99, 659.25, 587.33];
    notes.forEach((n, idx) => {
      playGlide(n, n, 0.28, 'sine', 0.09, idx * 0.2);
    });
  },
};
