// Turkey Run — Escape Thanksgiving: every sound is synthesized with WebAudio.
// One job: gobbles, clucks, whooshes and fanfares, with no audio files at all.
let audioContext = null;
let muted = false;

function context() {
  if (audioContext === null) {
    const AudioCtor = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioCtor) return null;
    audioContext = new AudioCtor();
  }
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

/** Unlock the audio context from a real user gesture (browsers demand one). */
export function unlockAudio() {
  context();
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone({ frequency, endFrequency, seconds, type, gain, when }) {
  if (muted) return;
  const ctx = context();
  if (ctx === null) return;
  const start = ctx.currentTime + (when ?? 0);
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type ?? 'sine';
  osc.frequency.setValueAtTime(frequency, start);
  if (endFrequency !== undefined) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), start + seconds);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain ?? 0.16, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  osc.connect(amp).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + seconds + 0.05);
}

function noise({ seconds, gain, when, lowpass }) {
  if (muted) return;
  const ctx = context();
  if (ctx === null) return;
  const start = ctx.currentTime + (when ?? 0);
  const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = lowpass ?? 1800;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(gain ?? 0.2, start);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(start);
}

/** The turkey's gobble: three fast descending chirps. */
export function playGobble() {
  tone({ frequency: 620, endFrequency: 300, seconds: 0.09, type: 'square', gain: 0.1 });
  tone({ frequency: 560, endFrequency: 260, seconds: 0.09, type: 'square', gain: 0.1, when: 0.1 });
  tone({ frequency: 700, endFrequency: 340, seconds: 0.12, type: 'square', gain: 0.12, when: 0.2 });
}

/** A soft cluck when the turkey grabs corn. */
export function playCluck() {
  tone({ frequency: 880, endFrequency: 660, seconds: 0.07, type: 'triangle', gain: 0.14 });
  tone({ frequency: 990, endFrequency: 740, seconds: 0.07, type: 'triangle', gain: 0.12, when: 0.07 });
}

/** A knife whistling past at head height. */
export function playKnifeWhoosh() {
  noise({ seconds: 0.28, gain: 0.22, lowpass: 3200 });
  tone({ frequency: 1400, endFrequency: 500, seconds: 0.24, type: 'sawtooth', gain: 0.05 });
}

/** The thud of a stumble, and the farmer's boots closing in. */
export function playStumble() {
  noise({ seconds: 0.18, gain: 0.3, lowpass: 700 });
  tone({ frequency: 160, endFrequency: 70, seconds: 0.22, type: 'sine', gain: 0.26 });
}

/** The oven roars when the turkey clears it. */
export function playOvenRoar() {
  noise({ seconds: 0.5, gain: 0.16, lowpass: 500 });
}

/** A golden feather: a bright little arpeggio. */
export function playFeather() {
  [660, 880, 1100].forEach((frequency, index) => {
    tone({ frequency, seconds: 0.12, type: 'triangle', gain: 0.12, when: index * 0.07 });
  });
}

/** The dinner bell: three low tolls when a course is survived. */
export function playCourseBell() {
  [392, 392, 523].forEach((frequency, index) => {
    tone({ frequency, seconds: 0.5, type: 'sine', gain: 0.2, when: index * 0.28 });
  });
}

/** Caught: a sad descending slide, then the farmer's laugh. */
export function playCaught() {
  tone({ frequency: 440, endFrequency: 110, seconds: 0.9, type: 'sawtooth', gain: 0.14 });
  tone({ frequency: 220, endFrequency: 330, seconds: 0.16, type: 'square', gain: 0.08, when: 1.0 });
  tone({ frequency: 220, endFrequency: 330, seconds: 0.16, type: 'square', gain: 0.08, when: 1.25 });
}

/** Escaped: a four-note fanfare for a free turkey. */
export function playEscapeFanfare() {
  [523, 659, 784, 1046].forEach((frequency, index) => {
    tone({ frequency, seconds: 0.32, type: 'triangle', gain: 0.18, when: index * 0.14 });
  });
  playGobble();
}
