let audioCtx: AudioContext | null = null;
let soundEnabledFlag = true;

export function setSoundEnabled(enabled: boolean): void {
  soundEnabledFlag = enabled;
}

function getCtx(): AudioContext | null {
  if (!soundEnabledFlag) return null;
  try {
    if (!audioCtx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  } catch {
    return null;
  }
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.2,
  delay = 0,
  endFreq?: number
): void {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime + delay;
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  } catch {
    // ignore Web Audio errors
  }
}

export function playDing(): void {
  playTone(587.33, 0.14, 'triangle', 0.22, 0);
  playTone(880, 0.24, 'sine', 0.22, 0.09);
  playTone(1174.66, 0.3, 'sine', 0.15, 0.16);
}

export function playOops(): void {
  playTone(300, 0.18, 'triangle', 0.18, 0, 210);
  playTone(230, 0.22, 'triangle', 0.16, 0.13, 165);
}

export function playPop(): void {
  playTone(420, 0.09, 'sine', 0.24, 0, 920);
}

export function playJump(): void {
  playTone(280, 0.16, 'sine', 0.18, 0, 620);
}

export function playSplash(): void {
  playTone(520, 0.12, 'sine', 0.16, 0, 180);
  playTone(760, 0.18, 'triangle', 0.12, 0.05, 290);
}

export function playClick(): void {
  playTone(520, 0.06, 'sine', 0.12, 0, 660);
}

export function playFanfare(): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((n, i) => {
    playTone(n, i === notes.length - 1 ? 0.55 : 0.18, 'triangle', 0.2, i * 0.11);
  });
  playTone(1318.5, 0.6, 'sine', 0.14, 0.44);
}

export function playRoar(): void {
  playTone(155, 0.45, 'sawtooth', 0.14, 0, 72);
  playTone(118, 0.5, 'triangle', 0.16, 0.04, 62);
}

export function playXylophoneNote(index: number): void {
  const freqs = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  const f = freqs[index % freqs.length];
  playTone(f, 0.42, 'sine', 0.28, 0);
  playTone(f * 2, 0.22, 'triangle', 0.08, 0);
}

export function speak(text: string, rate = 0.85, pitch = 1.08): void {
  if (!soundEnabledFlag) return;
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = rate;
    utter.pitch = pitch;
    utter.volume = 1;
    const voices = window.speechSynthesis.getVoices();
    const preferred =
      voices.find((v) => v.lang.startsWith('en') && /female|google|samantha|zira|jenny/i.test(v.name)) ||
      voices.find((v) => v.lang.startsWith('en'));
    if (preferred) utter.voice = preferred;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech errors
  }
}

export function speakStageLesson(letter: string, phonicsSpeak: string, word: string, sentence: string): void {
  speak(`${letter}. ${phonicsSpeak}. ${letter} for ${word}. ${sentence}`, 0.82, 1.08);
}

export function stopSpeaking(): void {
  try {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}
