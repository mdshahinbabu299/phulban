// One-off generator: procedural ambient placeholder audio.
// Soft rain-like filtered noise, 12s seamless loop, quiet.
// Replace with a proper CC0 track (see README) when available.
"use strict";
const fs = require("fs");
const path = require("path");

const RATE = 22050;
const SECONDS = 12;
const N = RATE * SECONDS;

// simple DSP state
let lp1 = 0, lp2 = 0, driftPhase = 0;

function sample(t) {
  // white noise -> two-pole lowpass ~ soft rain hiss
  const white = Math.random() * 2 - 1;
  lp1 += 0.08 * (white - lp1);
  lp2 += 0.04 * (lp1 - lp2);
  // slow amplitude drift (wind in leaves)
  driftPhase += (2 * Math.PI * 0.05) / RATE;
  const drift = 0.7 + 0.3 * Math.sin(driftPhase);
  // distant irregular "bird-like" soft chirps: very quiet AM sparkle
  const chirp = Math.sin(2 * Math.PI * 1900 * t) *
    Math.max(0, Math.sin(2 * Math.PI * 0.11 * t)) * 0.006;
  return (lp2 * 0.32 + chirp) * drift;
}

const data = Buffer.alloc(N * 2);
let peak = 1e-6;
const tmp = new Float64Array(N);
for (let i = 0; i < N; i++) {
  const v = sample(i / RATE);
  tmp[i] = v;
  if (Math.abs(v) > peak) peak = Math.abs(v);
}
const norm = 0.22 / peak; // keep it quiet (placeholder)
for (let i = 0; i < N; i++) {
  const v = Math.max(-1, Math.min(1, tmp[i] * norm));
  data.writeInt16LE((v * 32767) | 0, i * 2);
}

// WAV header
const header = Buffer.alloc(44);
header.write("RIFF", 0);
header.writeUInt32LE(36 + data.length, 4);
header.write("WAVE", 8);
header.write("fmt ", 12);
header.writeUInt32LE(16, 16);
header.writeUInt16LE(1, 20); // PCM
header.writeUInt16LE(1, 22); // mono
header.writeUInt32LE(RATE, 24);
header.writeUInt32LE(RATE * 2, 28); // byte rate
header.writeUInt16LE(2, 32); // block align
header.writeUInt16LE(16, 34); // bits
header.write("data", 36);
header.writeUInt32LE(data.length, 40);

const dir = path.join(__dirname, "..", "audio");
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, "ambient-night.wav"), Buffer.concat([header, data]));
console.log("wrote audio/ambient-night.wav", ((44 + data.length) / 1024).toFixed(0) + " KB");
