#!/usr/bin/env node
/**
 * Synthesizes the game's sound effects as 16-bit PCM WAV files.
 * Run with: node scripts/generate-sounds.js
 * Output: assets/sounds/*.wav
 */
const fs = require('fs');
const path = require('path');

const SAMPLE_RATE = 44100;
const OUT_DIR = path.join(__dirname, '..', 'assets', 'sounds');

function writeWav(filename, samples) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16); // PCM chunk size
  buffer.writeUInt16LE(1, 20); // PCM format
  buffer.writeUInt16LE(1, 22); // mono
  buffer.writeUInt32LE(SAMPLE_RATE, 24);
  buffer.writeUInt32LE(SAMPLE_RATE * 2, 28); // byte rate
  buffer.writeUInt16LE(2, 32); // block align
  buffer.writeUInt16LE(16, 34); // bits per sample
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);
  for (let i = 0; i < numSamples; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    buffer.writeInt16LE(Math.round(s * 32767), 44 + i * 2);
  }
  fs.writeFileSync(path.join(OUT_DIR, filename), buffer);
  console.log(`wrote ${filename} (${(buffer.length / 1024).toFixed(1)} KB)`);
}

function seconds(s) {
  return Math.floor(s * SAMPLE_RATE);
}

/** Sine tone with attack/decay envelope. */
function tone({ freq, duration, volume = 0.8, attack = 0.005, decay, shape = 'sine', sweepTo }) {
  const n = seconds(duration);
  const out = new Float64Array(n);
  const decayTime = decay ?? duration;
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    const f = sweepTo ? freq + (sweepTo - freq) * (t / duration) : freq;
    phase += (2 * Math.PI * f) / SAMPLE_RATE;
    let v;
    switch (shape) {
      case 'square':
        v = Math.sign(Math.sin(phase)) * 0.6;
        break;
      case 'saw':
        v = 2 * ((phase / (2 * Math.PI)) % 1) - 1;
        break;
      case 'triangle':
        v = (2 / Math.PI) * Math.asin(Math.sin(phase));
        break;
      default:
        v = Math.sin(phase);
    }
    const env = Math.min(1, t / attack) * Math.exp(-3 * (t / decayTime));
    out[i] = v * env * volume;
  }
  return out;
}

function silence(duration) {
  return new Float64Array(seconds(duration));
}

function concat(...parts) {
  const total = parts.reduce((s, p) => s + p.length, 0);
  const out = new Float64Array(total);
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

function mix(...parts) {
  const total = Math.max(...parts.map((p) => p.length));
  const out = new Float64Array(total);
  for (const p of parts) {
    for (let i = 0; i < p.length; i++) out[i] += p[i];
  }
  return out;
}

fs.mkdirSync(OUT_DIR, { recursive: true });

// Crisp press click: short bright blip.
writeWav('click.wav', mix(
  tone({ freq: 1400, duration: 0.06, volume: 0.55, decay: 0.03 }),
  tone({ freq: 2800, duration: 0.04, volume: 0.2, decay: 0.02 })
));

// Release pop: quick downward sweep.
writeWav('release.wav', tone({ freq: 900, sweepTo: 350, duration: 0.12, volume: 0.6, decay: 0.07 }));

// Countdown tick: soft LED-clock tick.
writeWav('tick.wav', tone({ freq: 1000, duration: 0.05, volume: 0.35, decay: 0.025, shape: 'triangle' }));

// Final-countdown heartbeat: two low thumps.
writeWav('heartbeat.wav', concat(
  mix(tone({ freq: 70, duration: 0.16, volume: 0.95, decay: 0.1 }), tone({ freq: 140, duration: 0.1, volume: 0.3, decay: 0.06 })),
  silence(0.12),
  mix(tone({ freq: 62, duration: 0.2, volume: 0.85, decay: 0.12 }), tone({ freq: 124, duration: 0.1, volume: 0.25, decay: 0.06 }))
));

// Time's-up buzzer: loud harsh dual-saw blast.
writeWav('buzzer.wav', mix(
  tone({ freq: 190, duration: 1.0, volume: 0.55, decay: 2.2, shape: 'saw' }),
  tone({ freq: 95, duration: 1.0, volume: 0.45, decay: 2.2, shape: 'saw' }),
  tone({ freq: 193, duration: 1.0, volume: 0.3, decay: 2.2, shape: 'square' })
));

// Victory: ascending major arpeggio.
writeWav('victory.wav', concat(
  tone({ freq: 523.25, duration: 0.16, volume: 0.6, decay: 0.14 }),
  tone({ freq: 659.25, duration: 0.16, volume: 0.6, decay: 0.14 }),
  tone({ freq: 783.99, duration: 0.16, volume: 0.6, decay: 0.14 }),
  mix(
    tone({ freq: 1046.5, duration: 0.55, volume: 0.55, decay: 0.4 }),
    tone({ freq: 523.25, duration: 0.55, volume: 0.25, decay: 0.4 })
  )
));

// Defeat: sagging minor descent.
writeWav('defeat.wav', concat(
  tone({ freq: 392, duration: 0.25, volume: 0.55, decay: 0.22 }),
  tone({ freq: 349.23, duration: 0.25, volume: 0.55, decay: 0.22 }),
  mix(
    tone({ freq: 293.66, duration: 0.7, volume: 0.5, decay: 0.5 }),
    tone({ freq: 146.83, duration: 0.7, volume: 0.35, decay: 0.5 })
  )
));

// Correct guess: bright two-note chime.
writeWav('correct.wav', concat(
  tone({ freq: 880, duration: 0.12, volume: 0.5, decay: 0.1 }),
  tone({ freq: 1318.5, duration: 0.3, volume: 0.55, decay: 0.24 })
));

// Wrong guess: dull double buzz.
writeWav('wrong.wav', concat(
  tone({ freq: 160, duration: 0.16, volume: 0.55, decay: 0.14, shape: 'square' }),
  silence(0.06),
  tone({ freq: 130, duration: 0.3, volume: 0.55, decay: 0.24, shape: 'square' })
));

// Menu tap: subtle soft click.
writeWav('menu.wav', tone({ freq: 700, duration: 0.05, volume: 0.35, decay: 0.03 }));

// Ambient menu music: slow-breathing minor pad, built from partials whose
// frequencies and LFO periods divide the duration so the file loops cleanly.
(function music() {
  const DURATION = 12;
  const n = seconds(DURATION);
  const out = new Float64Array(n);
  const base = 1 / DURATION;
  const snap = (f) => Math.round(f / base) * base;
  // A minor: A2, C3, E3, A3 plus a whisper of B4 for air.
  const partials = [
    { f: snap(110), a: 0.3, lfo: 1 },
    { f: snap(130.81), a: 0.22, lfo: 2 },
    { f: snap(164.81), a: 0.22, lfo: 3 },
    { f: snap(220), a: 0.16, lfo: 2 },
    { f: snap(493.88), a: 0.045, lfo: 4 },
  ];
  for (let i = 0; i < n; i++) {
    const t = i / SAMPLE_RATE;
    let v = 0;
    for (const p of partials) {
      const lfo = 0.65 + 0.35 * Math.sin((2 * Math.PI * p.lfo * t) / DURATION);
      v += Math.sin(2 * Math.PI * p.f * t) * p.a * lfo;
    }
    out[i] = v * 0.55;
  }
  writeWav('music.wav', out);
})();

console.log('done');
