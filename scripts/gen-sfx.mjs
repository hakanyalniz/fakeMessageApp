// Synthesizes the phone's tiny UI sound effects as 16-bit PCM WAV files.
// Run with: node scripts/gen-sfx.mjs   (output: public/sfx/*.wav)
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '../public/sfx');
mkdirSync(OUT, { recursive: true });

const RATE = 22050;
const sec = (ms) => Math.round((ms / 1000) * RATE);

function wav(samples) {
  const data = Buffer.alloc(samples.length * 2);
  samples.forEach((s, i) => {
    const clamped = Math.max(-1, Math.min(1, s));
    data.writeInt16LE(Math.round(clamped * 32767), i * 2);
  });
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16); // fmt chunk size
  header.writeUInt16LE(1, 20); // PCM
  header.writeUInt16LE(1, 22); // mono
  header.writeUInt32LE(RATE, 24);
  header.writeUInt32LE(RATE * 2, 28); // byte rate
  header.writeUInt16LE(2, 32); // block align
  header.writeUInt16LE(16, 34); // bits per sample
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  return Buffer.concat([header, data]);
}

// Linear attack over attackMs, then exponential decay with time constant tauMs.
function env(i, attackMs, tauMs) {
  const a = (attackMs / 1000) * RATE;
  if (i < a) return i / a;
  return Math.exp(-((i - a) / RATE) / (tauMs / 1000));
}

const files = {};

// click — short bright tick for buttons.
{
  const out = [];
  for (let i = 0; i < sec(45); i++) {
    const t = i / RATE;
    out.push(env(i, 1.5, 9) * (0.5 * Math.sin(2 * Math.PI * 1900 * t) + 0.15 * Math.sin(2 * Math.PI * 3800 * t)));
  }
  files['click.wav'] = out;
}

// send — quick upward chirp when a message leaves the composer.
{
  const out = [];
  let phase = 0;
  for (let i = 0; i < sec(120); i++) {
    const t = i / RATE;
    const freq = 520 + (1400 - 520) * Math.min(1, t / 0.1);
    phase += (2 * Math.PI * freq) / RATE;
    out.push(env(i, 4, 38) * 0.45 * Math.sin(phase));
  }
  files['send.wav'] = out;
}

// open — soft two-note chime when an app opens.
{
  const out = [];
  const n = sec(220);
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    let v = 0;
    if (t < 0.11) v += 0.4 * Math.sin(2 * Math.PI * 784 * t) * env(i, 4, 45);
    const j = i - sec(80);
    if (j >= 0) v += 0.4 * Math.sin(2 * Math.PI * 1175 * (j / RATE)) * env(j, 4, 55);
    out.push(v);
  }
  files['open.wav'] = out;
}

// The exponential decay never reaches exactly zero; cutting the buffer
// mid-amplitude hard makes a click. Fade the tail out linearly instead.
function fadeOut(samples, ms = 8) {
  const n = Math.min(samples.length, Math.round((ms / 1000) * RATE));
  for (let i = 0; i < n; i++) samples[samples.length - 1 - i] *= i / n;
  return samples;
}

for (const [name, samples] of Object.entries(files)) {
  const buffer = wav(fadeOut(samples));
  writeFileSync(resolve(OUT, name), buffer);
  console.log(`${name}: ${(buffer.length / 1024).toFixed(1)} kB, tail sample ${samples[samples.length - 1].toFixed(5)}`);
}