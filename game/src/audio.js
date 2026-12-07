// The Mothlight Post — tiny WebAudio sound effects, synthesised live.
// No audio files, nothing to download; the harbour is made of oscillators.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) return null;
    context = new AudioCtor();
  }
  if (context.state === "suspended") context.resume();
  return context;
}

export function setMuted(value) {
  muted = value;
}

export function isMuted() {
  return muted;
}

function tone(freq, start, length, type = "sine", gain = 0.12) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  const at = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  amp.gain.setValueAtTime(0, at);
  amp.gain.linearRampToValueAtTime(gain, at + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(amp).connect(ctx.destination);
  osc.start(at);
  osc.stop(at + length + 0.05);
}

function noise(start, length, filterFreq, gain = 0.08) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const frames = Math.floor(ctx.sampleRate * length);
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) data[i] = Math.random() * 2 - 1;
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = filterFreq;
  const amp = ctx.createGain();
  const at = ctx.currentTime + start;
  amp.gain.setValueAtTime(gain, at);
  amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
  source.connect(filter).connect(amp).connect(ctx.destination);
  source.start(at);
}

export function playSfx(name) {
  if (muted) return;
  switch (name) {
    case "click":
      tone(660, 0, 0.07, "triangle", 0.05);
      break;
    case "pickup":
      tone(523, 0, 0.14, "triangle", 0.1);
      tone(784, 0.09, 0.2, "triangle", 0.1);
      break;
    case "combine":
      tone(392, 0, 0.12, "triangle", 0.1);
      tone(587, 0.1, 0.12, "triangle", 0.1);
      tone(880, 0.2, 0.24, "triangle", 0.1);
      break;
    case "splash":
      noise(0, 0.45, 900, 0.14);
      tone(1180, 0.32, 0.3, "sine", 0.07);
      break;
    case "unlock":
      tone(220, 0, 0.1, "square", 0.05);
      tone(440, 0.12, 0.18, "triangle", 0.1);
      noise(0.05, 0.12, 2400, 0.05);
      break;
    case "pour":
      noise(0, 0.7, 620, 0.1);
      tone(196, 0.1, 0.5, "sine", 0.05);
      break;
    case "bell":
      tone(1046, 0, 1.4, "sine", 0.14);
      tone(1568, 0, 0.9, "sine", 0.06);
      tone(523, 0, 1.1, "sine", 0.05);
      break;
    case "step":
      noise(0, 0.05, 500, 0.025);
      break;
    case "win":
      [523, 659, 784, 1046].forEach((freq, i) => tone(freq, i * 0.16, 0.7, "triangle", 0.11));
      tone(262, 0.7, 1.1, "sine", 0.09);
      tone(196, 1.15, 1.3, "sine", 0.09);
      break;
    default:
      break;
  }
}
