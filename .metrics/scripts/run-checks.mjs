#!/usr/bin/env node
// Runs typecheck/lint/test/build (whichever exist in package.json) and
// reports pass/fail. Usable standalone (CLI) or imported (runAllChecks) by
// end-run.mjs for a final-state verification snapshot.

import { execSync } from 'node:child_process';
import { readPackageJson, appendEvent, ROOT } from './lib.mjs';

export function runAllChecks({ record = false } = {}) {
  const pkg = readPackageJson();
  const scripts = (pkg && pkg.scripts) || {};
  const results = {};

  for (const check of ['typecheck', 'lint', 'test', 'build']) {
    if (!scripts[check]) {
      results[check] = null; // script not defined yet — not "failed", just unknown
      continue;
    }
    let passed;
    try {
      execSync(`npm run ${check} --silent`, { cwd: ROOT, stdio: 'ignore' });
      passed = true;
    } catch {
      passed = false;
    }
    results[check] = passed;
    if (record) appendEvent('check_result', { check, passed });
  }

  return results;
}

const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('run-checks.mjs');
if (isMain) {
  const results = runAllChecks({ record: true });
  for (const [check, passed] of Object.entries(results)) {
    const label = passed === null ? '정의 안 됨' : passed ? '통과' : '실패';
    console.log(`${check}: ${label}`);
  }
  const anyFailed = Object.values(results).some((v) => v === false);
  process.exit(anyFailed ? 1 : 0);
}
