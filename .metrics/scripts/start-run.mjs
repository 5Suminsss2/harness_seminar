#!/usr/bin/env node
// Usage: npm run metrics:start -- --mode=control --run=1 [--experimentId=...]

import fs from 'node:fs';
import { readCurrentRun, writeJSON, appendEvent, readJSON, CURRENT_RUN_FILE, EXPERIMENT_FILE, RUNS_DIR, nowIso } from './lib.mjs';

function parseArgs() {
  const args = {};
  for (const a of process.argv.slice(2)) {
    const m = a.match(/^--([^=]+)=(.*)$/);
    if (m) args[m[1]] = m[2];
  }
  return args;
}

function fail(msg) {
  console.error(`[metrics:start] ${msg}`);
  process.exit(1);
}

const args = parseArgs();
const mode = args.mode;
const run = Number(args.run);

if (mode !== 'control' && mode !== 'harness') {
  fail(`--mode must be "control" or "harness" (got: ${args.mode})`);
}
if (!Number.isInteger(run) || run < 1) {
  fail(`--run must be a positive integer (got: ${args.run})`);
}

const existing = readCurrentRun();
if (existing) {
  fail(
    `이미 진행 중인 실행이 있습니다 (${existing.mode} run ${existing.run}, 시작: ${existing.startedAt}). ` +
      `먼저 "npm run metrics:end"로 종료하세요.`
  );
}

// Run numbers are permanent once a report exists for them — never silently
// conflate two attempts' events under the same mode+run key.
if (fs.existsSync(RUNS_DIR)) {
  const clash = fs.readdirSync(RUNS_DIR).some((f) => f.startsWith(`${mode}-run${run}-`));
  if (clash) {
    fail(`${mode} run ${run} 리포트가 이미 존재합니다. 원본 데이터는 덮어쓰지 않습니다 — 다른 --run 번호를 쓰세요.`);
  }
}

const experiment = readJSON(EXPERIMENT_FILE, {});
const experimentId = args.experimentId || experiment.experimentId || 'unnamed-experiment';

const runRecord = {
  experimentId,
  mode,
  run,
  startedAt: nowIso(),
  endedAt: null,
};

writeJSON(CURRENT_RUN_FILE, runRecord);
appendEvent('run_start', {});

console.log(`[metrics:start] ${mode} run ${run} 시작 (${runRecord.startedAt})`);
console.log('[metrics:start] 공정성 불변식을 확인하세요: 동일 모델/설정, 동일 초기 커밋, 동일 요구사항 (.metrics/experiment.json).');
