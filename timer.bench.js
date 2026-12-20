/**
 * KRONOS P-05 — Benchmark de Rendimiento (timer.bench.js)
 * Mide 100,000 iteraciones del motor puro en memoria.
 */
import {
  MODES,
  formatTime,
  calculateDashOffset,
  getNextMode,
} from './timer.js';

const ITERATIONS = 100_000;

// Warmup del motor V8
for (let i = 0; i < 1000; i++) {
  formatTime(i);
  calculateDashOffset(i, MODES.focus.duration);
}

const start = performance.now();
for (let i = 0; i < ITERATIONS; i++) {
  const sec = i % MODES.focus.duration;
  formatTime(sec);
  calculateDashOffset(sec, MODES.focus.duration);
  getNextMode('focus', i);
}
const durationMs = performance.now() - start;
const opsPerSec = Math.round(ITERATIONS / (durationMs / 1000));

console.log('======================================================');
console.log('KRONOS P-05 — BENCHMARK DE RENDIMIENTO');
console.log('======================================================');
console.log(`Iteraciones : ${ITERATIONS.toLocaleString()}`);
console.log(`Tiempo total: ${durationMs.toFixed(2)} ms`);
console.log(`Velocidad   : ${opsPerSec.toLocaleString()} ciclos/segundo`);
console.log('======================================================');