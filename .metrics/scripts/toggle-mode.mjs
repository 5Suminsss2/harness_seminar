#!/usr/bin/env node
// Usage: node .metrics/scripts/toggle-mode.mjs <control|harness|status>
//
// Switches the repo between "harness" (CLAUDE.md + Skills + service Hooks +
// docs present) and "control" (all of those hidden, but the .metrics
// observation hooks stay active) so metrics:start/end can measure both
// conditions with the same external scripts — per experiment.json's
// fairness invariant "측정 코드가 없는 control 조건에서도 동일한 외부 측정
// 스크립트를 사용한다". Never deletes anything: harness files are moved
// into .metrics/.harness-backup/ and moved back on restore.

import fs from 'node:fs';
import path from 'node:path';
import { ROOT, METRICS_DIR, readCurrentRun, writeJSON, readJSON } from './lib.mjs';

const BACKUP_DIR = path.join(METRICS_DIR, '.harness-backup');
const MODE_FILE = path.join(METRICS_DIR, '.harness-mode.json');
const SETTINGS_FILE = path.join(ROOT, '.claude', 'settings.json');
const SETTINGS_BACKUP = path.join(BACKUP_DIR, 'settings.json');

// What "the harness" consists of for this experiment (relative to ROOT).
const HARNESS_PATHS = [
  'CLAUDE.md',
  'docs',
  '.claude/skills',
  '.claude/hooks/guard-secrets.js',
  '.claude/hooks/commit-guard.js',
  '.claude/hooks/format-on-write.js',
];

function controlOnlySettings() {
  const metricsHook = (hookName, timeout = 5, statusMessage = '측정 이벤트 기록 중...') => ({
    type: 'command',
    command: `node "$CLAUDE_PROJECT_DIR/.metrics/scripts/record-event.mjs" --hook=${hookName} 2>/dev/null || true`,
    shell: 'bash',
    timeout,
    statusMessage,
  });
  return {
    hooks: {
      PreToolUse: [{ matcher: '.*', hooks: [metricsHook('PreToolUse')] }],
      PostToolUse: [{ matcher: '.*', hooks: [metricsHook('PostToolUse')] }],
      PostToolUseFailure: [{ matcher: '.*', hooks: [metricsHook('PostToolUseFailure')] }],
      SessionStart: [{ hooks: [metricsHook('SessionStart', 5, '측정 세션 시작 기록 중...')] }],
      UserPromptSubmit: [{ hooks: [metricsHook('UserPromptSubmit')] }],
      Stop: [{ hooks: [metricsHook('Stop', 10, '측정 세션 종료 기록 중...')] }],
    },
  };
}

function fail(msg) {
  console.error(`[toggle-mode] ${msg}`);
  process.exit(1);
}

function readMode() {
  return readJSON(MODE_FILE, { mode: 'harness', switchedAt: null }).mode;
}

function moveInto(relPath, toBackup) {
  const src = toBackup ? path.join(ROOT, relPath) : path.join(BACKUP_DIR, relPath);
  const dest = toBackup ? path.join(BACKUP_DIR, relPath) : path.join(ROOT, relPath);
  if (!fs.existsSync(src)) return false;
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.renameSync(src, dest);
  return true;
}

function toControl() {
  if (readMode() === 'control') fail('이미 control 모드입니다.');
  if (fs.existsSync(BACKUP_DIR) && fs.readdirSync(BACKUP_DIR).length) {
    fail(`${BACKUP_DIR}에 이전 백업이 남아 있습니다. 먼저 harness 모드로 복원하세요 (충돌 방지를 위해 자동으로 덮어쓰지 않습니다).`);
  }
  fs.mkdirSync(BACKUP_DIR, { recursive: true });

  const moved = [];
  for (const p of HARNESS_PATHS) {
    if (moveInto(p, true)) moved.push(p);
  }

  if (fs.existsSync(SETTINGS_FILE)) fs.renameSync(SETTINGS_FILE, SETTINGS_BACKUP);
  writeJSON(SETTINGS_FILE, controlOnlySettings());

  writeJSON(MODE_FILE, { mode: 'control', switchedAt: new Date().toISOString() });
  console.log(`[toggle-mode] control 모드로 전환했습니다. 이동된 항목: ${moved.join(', ') || '(없음)'}`);
  console.log('[toggle-mode] CLAUDE.md / docs/ / Skills / 서비스 Hooks가 사라지고, 측정용 hook만 남았습니다.');
  console.log('[toggle-mode] 되돌리려면: node .metrics/scripts/toggle-mode.mjs harness');
}

function toHarness() {
  if (readMode() === 'harness') fail('이미 harness 모드입니다.');
  if (!fs.existsSync(BACKUP_DIR)) fail('백업이 없습니다 — 복원할 것이 없습니다.');

  const restored = [];
  for (const p of HARNESS_PATHS) {
    if (moveInto(p, false)) restored.push(p);
  }

  if (fs.existsSync(SETTINGS_BACKUP)) {
    fs.rmSync(SETTINGS_FILE, { force: true });
    fs.renameSync(SETTINGS_BACKUP, SETTINGS_FILE);
  }

  try {
    fs.rmSync(BACKUP_DIR, { recursive: true, force: true });
  } catch {
    // leftover backup dir is harmless; next toControl() will complain if non-empty
  }

  writeJSON(MODE_FILE, { mode: 'harness', switchedAt: new Date().toISOString() });
  console.log(`[toggle-mode] harness 모드로 복원했습니다. 복원된 항목: ${restored.join(', ') || '(없음)'}`);
}

const cmd = process.argv[2];

if (cmd === 'control' || cmd === 'harness') {
  const current = readCurrentRun();
  if (current) {
    fail(`진행 중인 측정 run이 있습니다 (${current.mode} run ${current.run}). 먼저 "npm run metrics:end"로 종료한 뒤 모드를 전환하세요.`);
  }
}

if (cmd === 'control') toControl();
else if (cmd === 'harness') toHarness();
else if (cmd === 'status') console.log(`현재 모드: ${readMode()}`);
else {
  console.error('사용법: node .metrics/scripts/toggle-mode.mjs <control|harness|status>');
  process.exit(1);
}
