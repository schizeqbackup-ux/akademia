import { Locale } from '../../core/types';

const MUTE_KEY = 'kocia_akademia_muted';
let audioCtx: AudioContext | null = null;
let mutedState = false;

try {
  if (typeof window !== 'undefined') {
    mutedState = window.localStorage.getItem(MUTE_KEY) === '1';
  }
} catch {
  // Ignore storage errors
}

export function isAudioMuted(): boolean {
  return mutedState;
}

export function setAudioMuted(muted: boolean): void {
  mutedState = muted;
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
      if (muted && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
  } catch {
    // Ignore storage errors
  }
}

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined' || mutedState) return null;
  if (!audioCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.14,
  delay = 0
) {
  if (mutedState) return;
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + delay;

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export const sfx = {
  pop: () => playTone(520, 0.08, 'triangle', 0.15),
  back: () => playTone(340, 0.08, 'sine', 0.12),
  hint: () => {
    playTone(660, 0.12, 'sine', 0.12, 0);
    playTone(880, 0.16, 'sine', 0.12, 0.09);
  },
  error: () => {
    playTone(260, 0.12, 'sawtooth', 0.08, 0);
    playTone(210, 0.18, 'sawtooth', 0.08, 0.1);
  },
  success: () => {
    playTone(523.25, 0.12, 'triangle', 0.15, 0);
    playTone(659.25, 0.12, 'triangle', 0.15, 0.09);
    playTone(783.99, 0.22, 'triangle', 0.16, 0.18);
  },
  rip: () => {
    playTone(320, 0.06, 'sawtooth', 0.1, 0);
    playTone(480, 0.07, 'triangle', 0.12, 0.05);
    playTone(720, 0.09, 'triangle', 0.14, 0.1);
  },
  fanfare: () => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => playTone(n, 0.22, 'triangle', 0.16, i * 0.1));
  },
  rainbow: () => {
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    notes.forEach((n, i) => playTone(n, 0.25, 'triangle', 0.17, i * 0.085));
  },
};

const LANG_MAP: Record<Locale, string> = {
  pl: 'pl-PL',
  en: 'en-GB',
  nl: 'nl-NL',
};

export function speakWord(text: string, locale: Locale): void {
  if (mutedState || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.toLowerCase());
    utter.lang = LANG_MAP[locale];
    utter.rate = 0.88;
    utter.pitch = 1.1;
    window.speechSynthesis.speak(utter);
  } catch {
    // Speech synthesis unavailable
  }
}
