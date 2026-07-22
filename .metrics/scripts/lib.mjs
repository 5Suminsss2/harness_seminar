// Shared helpers for the harness-effect metrics scripts. Every function here
// is defensive: metrics collection must never be able to break or block the
// actual development session it's observing (hooks only ever append; they
// never throw out of this module, and they never write outside an armed run).

import { fileURLToPath } from 'node:url';
import path from 'node:path';
import fs from 'node:fs';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const METRICS_DIR = path.join(ROOT, '.metrics');
export const CURRENT_RUN_FILE = path.join(METRICS_DIR, 'current-run.json');
export const EVENTS_FILE = path.join(METRICS_DIR, 'events.jsonl');
export const EXPERIMENT_FILE = path.join(METRICS_DIR, 'experiment.json');
export const REQUIREMENTS_FILE = path.join(METRICS_DIR, 'requirements.json');
export const RUNS_DIR = path.join(METRICS_DIR, 'reports', 'runs');

export function nowIso() {
  return new Date().toISOString();
}

export function readJSON(file, fallback = null) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

export function writeJSON(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', 'utf8');
}

// A run is "armed" only between metrics:start and metrics:end. Hooks check
// this before writing anything, so metrics collection has a hard boundary
// that matches the experiment boundary.
export function readCurrentRun() {
  const run = readJSON(CURRENT_RUN_FILE, {});
  return run && run.startedAt && !run.endedAt ? run : null;
}

// Strips things that look like secrets (API keys, JWTs, long inline
// assignments) so raw command lines / file paths can be logged without
// leaking .env values a developer might type inline, and truncates long
// strings so full file contents can never end up in the log by accident.
export function redact(input, maxLen = 200) {
  if (typeof input !== 'string') return input;
  let s = input
    .replace(/sk-[A-Za-z0-9_-]{12,}/g, 'sk-[REDACTED]')
    .replace(/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}\.[A-Za-z0-9_-]{5,}/g, '[REDACTED_JWT]')
    .replace(/(=|:)\s*['"]?[A-Za-z0-9+/_-]{20,}['"]?/g, '$1[REDACTED]');
  if (s.length > maxLen) s = s.slice(0, maxLen) + '…';
  return s;
}

export function appendEvent(type, data = {}) {
  try {
    const run = readCurrentRun();
    if (!run) return;
    const event = {
      ts: nowIso(),
      type,
      experimentId: run.experimentId,
      mode: run.mode,
      run: run.run,
      ...data,
    };
    fs.mkdirSync(METRICS_DIR, { recursive: true });
    fs.appendFileSync(EVENTS_FILE, JSON.stringify(event) + '\n', 'utf8');
  } catch {
    // metrics must never break the session being measured
  }
}

export function readEventsForRun(mode, run) {
  try {
    const lines = fs.readFileSync(EVENTS_FILE, 'utf8').split('\n').filter(Boolean);
    return lines
      .map((l) => {
        try {
          return JSON.parse(l);
        } catch {
          return null;
        }
      })
      .filter((e) => e && e.mode === mode && e.run === run);
  } catch {
    return [];
  }
}

export function readPackageJson() {
  return readJSON(path.join(ROOT, 'package.json'), null);
}

export function classifyCommand(cmd) {
  if (!cmd) return null;
  const c = cmd.toLowerCase();
  if (/\btypecheck\b|\btsc\b/.test(c)) return 'typecheck';
  if (/\blint\b|\beslint\b/.test(c)) return 'lint';
  if (/\btest\b|\bvitest\b|\bjest\b/.test(c)) return 'test';
  if (/\bbuild\b/.test(c)) return 'build';
  if (/npm run dev\b|npm start\b|\bvite\b(?!.*build)|next dev\b/.test(c)) return 'run';
  return null;
}

export function mean(nums) {
  const clean = (nums || []).filter((n) => typeof n === 'number' && !Number.isNaN(n));
  if (!clean.length) return null;
  return clean.reduce((a, b) => a + b, 0) / clean.length;
}

export function median(nums) {
  const clean = (nums || []).filter((n) => typeof n === 'number' && !Number.isNaN(n));
  if (!clean.length) return null;
  const s = [...clean].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function stddev(nums) {
  const clean = (nums || []).filter((n) => typeof n === 'number' && !Number.isNaN(n));
  if (clean.length < 2) return null;
  const m = mean(clean);
  const variance = clean.reduce((a, b) => a + (b - m) ** 2, 0) / (clean.length - 1);
  return Math.sqrt(variance);
}
