#!/usr/bin/env node
// Usage: npm run metrics:end
// Closes the current armed run: snapshots final typecheck/lint/test/build
// state, aggregates events.jsonl for this run, best-effort-analyzes the
// session transcript (if the Stop hook captured one), and writes the final
// run report to .metrics/reports/runs/. Never modifies past run reports.

import fs from 'node:fs';
import path from 'node:path';
import {
  readCurrentRun,
  writeJSON,
  appendEvent,
  readEventsForRun,
  readJSON,
  CURRENT_RUN_FILE,
  RUNS_DIR,
  REQUIREMENTS_FILE,
  nowIso,
} from './lib.mjs';
import { runAllChecks } from './run-checks.mjs';
import { analyzeTranscript } from './analyze-transcript.mjs';

function fail(msg) {
  console.error(`[metrics:end] ${msg}`);
  process.exit(1);
}

const current = readCurrentRun();
if (!current) fail('진행 중인 실행이 없습니다. "npm run metrics:start"로 먼저 시작하세요.');

const endedAt = nowIso();
const startMs = new Date(current.startedAt).getTime();
const endMs = new Date(endedAt).getTime();
const durationSeconds = Math.round((endMs - startMs) / 1000);

appendEvent('run_end', {});
const events = readEventsForRun(current.mode, current.run);

function firstTs(type, pred = () => true) {
  const e = events.find((ev) => ev.type === type && pred(ev));
  return e ? e.ts : null;
}
function secondsFromStart(iso) {
  return iso ? Math.round((new Date(iso).getTime() - startMs) / 1000) : null;
}
function countType(type, pred = () => true) {
  return events.filter((e) => e.type === type && pred(e)).length;
}

const timing = {
  firstEditSeconds: secondsFromStart(firstTs('post_tool', (e) => e.tool === 'Write' || e.tool === 'Edit')),
  firstRunSuccessSeconds: secondsFromStart(firstTs('run_result', (e) => e.passed)),
  firstTypecheckPassSeconds: secondsFromStart(firstTs('check_result', (e) => e.check === 'typecheck' && e.passed)),
  firstLintPassSeconds: secondsFromStart(firstTs('check_result', (e) => e.check === 'lint' && e.passed)),
  firstTestPassSeconds: secondsFromStart(firstTs('check_result', (e) => e.check === 'test' && e.passed)),
  firstBuildPassSeconds: secondsFromStart(firstTs('check_result', (e) => e.check === 'build' && e.passed)),
  // Requires requirements.items to be marked complete by a human first —
  // filled in later when the run report is manually reviewed.
  allRequirementsCompleteSeconds: null,
};

const preToolEvents = events.filter((e) => e.type === 'pre_tool');
const postToolEvents = events.filter((e) => e.type === 'post_tool');
const failureEvents = events.filter((e) => e.type === 'post_tool_failure');

const fileWriteTargets = postToolEvents
  .filter((e) => e.tool === 'Write' || e.tool === 'Edit')
  .map((e) => e.target)
  .filter(Boolean);
const editCounts = {};
for (const t of fileWriteTargets) editCounts[t] = (editCounts[t] || 0) + 1;
const repeatedFileEdits = Object.values(editCounts).filter((n) => n > 1).length;

const toolUsage = {
  totalSteps: preToolEvents.length,
  commands: preToolEvents.filter((e) => e.tool === 'Bash').length,
  fileReads: postToolEvents.filter((e) => e.tool === 'Read').length,
  fileWrites: fileWriteTargets.length,
  repeatedFileEdits,
  testRuns: countType('check_result', (e) => e.check === 'test'),
  failedCommands: failureEvents.filter((e) => e.tool === 'Bash').length,
  // Not mechanically derivable from tool events — needs a human skim of the
  // transcript/diff; left null rather than guessed.
  errorFixTimeSeconds: null,
  reworkCount: null,
};

const verification = {
  typecheckAttempts: countType('check_result', (e) => e.check === 'typecheck'),
  lintAttempts: countType('check_result', (e) => e.check === 'lint'),
  testAttempts: countType('check_result', (e) => e.check === 'test'),
  buildAttempts: countType('check_result', (e) => e.check === 'build'),
  typecheckFailures: countType('check_result', (e) => e.check === 'typecheck' && !e.passed),
  lintFailures: countType('check_result', (e) => e.check === 'lint' && !e.passed),
  testFailures: countType('check_result', (e) => e.check === 'test' && !e.passed),
  buildFailures: countType('check_result', (e) => e.check === 'build' && !e.passed),
  typecheckPassed: null,
  lintPassed: null,
  testsPassed: null,
  buildPassed: null,
};

// Final-state snapshot (ground truth "is it passing right now"), separate
// from the attempt/failure counts above which reflect what happened during
// the session. Not recorded as new check_result events (that would inflate
// attempt counts with this end-of-run housekeeping check).
const finalChecks = runAllChecks({ record: false });
verification.typecheckPassed = finalChecks.typecheck;
verification.lintPassed = finalChecks.lint;
verification.testsPassed = finalChecks.test;
verification.buildPassed = finalChecks.build;

const environmentInterruptions = failureEvents.filter((e) =>
  ['permission', 'timeout', 'network'].includes(e.errorType)
).length;

let claudeQuestions = { total: 0, clarification: 0, decision: 0, permission: 0, blocker: 0, optional: 0 };
let userInterventions = {
  total: 0,
  corrections: 0,
  repeatedInstructions: 0,
  userReportedErrors: 0,
  manualCodeChanges: 0,
  environmentInterruptions: 0,
};
let manualReviewCandidates = [];
let transcriptAnalyzed = false;
let parseWarnings = null;

if (current.transcriptPath && fs.existsSync(current.transcriptPath)) {
  try {
    const result = analyzeTranscript(current.transcriptPath);
    claudeQuestions = result.claudeQuestions;
    userInterventions = result.userInterventions;
    manualReviewCandidates = result.candidates;
    parseWarnings = result.parseWarnings;
    transcriptAnalyzed = true;
  } catch (e) {
    manualReviewCandidates.push({ note: `transcript 분석 실패: ${String(e.message || e)}` });
  }
} else {
  manualReviewCandidates.push({ note: 'transcript를 찾지 못해 claudeQuestions/userInterventions는 이벤트 기반 값만 반영되었습니다.' });
}

// environmentInterruptions is derived from hook-observed failures, not the
// transcript, so it's authoritative regardless of transcript analysis.
userInterventions.environmentInterruptions = environmentInterruptions;
userInterventions.total =
  userInterventions.corrections +
  userInterventions.repeatedInstructions +
  userInterventions.userReportedErrors +
  userInterventions.manualCodeChanges +
  userInterventions.environmentInterruptions;
claudeQuestions.total =
  claudeQuestions.clarification + claudeQuestions.decision + claudeQuestions.permission + claudeQuestions.blocker + claudeQuestions.optional;

const requirementsDef = readJSON(REQUIREMENTS_FILE, { items: [] });
const items = (requirementsDef.items || []).map((it) => ({
  id: it.id,
  description: it.description,
  status: 'unverified',
  evidence: [],
}));
const requirements = {
  total: items.length,
  completed: 0,
  unverified: items.length,
  completionRate: 0,
  items,
};

// quality metrics need human/browser/code review against rubric.json —
// these are placeholders (not measurements) until reviewed:true is set.
const quality = {
  functionalErrors: 0,
  securityViolations: 0,
  invariantViolations: 0,
  duplicateCode: 0,
  hardcodedColors: 0,
  secretExposureCount: 0,
  docsUpdated: null,
  reviewed: false,
};

// Claude Code doesn't expose token/cost data to hook scripts — never estimate.
const tokens = { input: null, output: null, cache: null, estimatedCost: null, contextCompactions: null };

const report = {
  experimentId: current.experimentId,
  mode: current.mode,
  run: current.run,
  startedAt: current.startedAt,
  endedAt,
  durationSeconds,
  timing,
  claudeQuestions,
  userInterventions,
  toolUsage,
  verification,
  requirements,
  quality,
  tokens,
  manualReview: {
    candidates: manualReviewCandidates,
    transcriptAnalyzed,
    transcriptParseWarnings: parseWarnings,
    reviewedByHuman: false,
    notes: '',
  },
  meta: {
    generatedBy: 'end-run.mjs',
    eventsCounted: events.length,
  },
};

fs.mkdirSync(RUNS_DIR, { recursive: true });
const fileName = `${current.mode}-run${current.run}-${endedAt.replace(/[:.]/g, '-')}.json`;
writeJSON(path.join(RUNS_DIR, fileName), report);
writeJSON(CURRENT_RUN_FILE, {}); // disarm

console.log(`[metrics:end] ${current.mode} run ${current.run} 종료 (${durationSeconds}초)`);
console.log(`[metrics:end] 리포트: .metrics/reports/runs/${fileName}`);
console.log('[metrics:end] requirements/quality는 자동 판정되지 않았습니다 — rubric.json 기준으로 수동 검토 후 report 파일을 직접 채워주세요.');
