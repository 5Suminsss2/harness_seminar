#!/usr/bin/env node
// Usage: npm run metrics:report
// Reads every run report under .metrics/reports/runs/ (never modifies them),
// groups by mode, and writes .metrics/reports/comparison.{json,md}.

import fs from 'node:fs';
import path from 'node:path';
import { RUNS_DIR, METRICS_DIR, readJSON, writeJSON, mean, median, stddev } from './lib.mjs';

const MIN_RUNS_PER_MODE = 3;

function loadRuns() {
  if (!fs.existsSync(RUNS_DIR)) return [];
  return fs
    .readdirSync(RUNS_DIR)
    .filter((f) => f.endsWith('.json'))
    .map((f) => readJSON(path.join(RUNS_DIR, f), null))
    .filter(Boolean);
}

function firstVerificationPassSeconds(run) {
  const vals = [
    run.timing?.firstTypecheckPassSeconds,
    run.timing?.firstLintPassSeconds,
    run.timing?.firstTestPassSeconds,
    run.timing?.firstBuildPassSeconds,
  ].filter((v) => v !== null && v !== undefined);
  return vals.length ? Math.min(...vals) : null;
}

function verificationFailures(run) {
  const v = run.verification || {};
  return (v.typecheckFailures || 0) + (v.lintFailures || 0) + (v.testFailures || 0) + (v.buildFailures || 0);
}

function stats(nums) {
  return { mean: mean(nums), median: median(nums), stddev: stddev(nums), n: (nums || []).filter((n) => typeof n === 'number').length };
}

function summarize(runs) {
  return {
    n: runs.length,
    durationSeconds: stats(runs.map((r) => r.durationSeconds)),
    claudeQuestionsTotal: stats(runs.map((r) => r.claudeQuestions?.total)),
    userInterventionsTotal: stats(runs.map((r) => r.userInterventions?.total)),
    verificationFailures: stats(runs.map(verificationFailures)),
    completionRate: stats(runs.map((r) => r.requirements?.completionRate)),
    firstVerificationPassSeconds: stats(runs.map(firstVerificationPassSeconds)),
    reworkCount: stats(runs.map((r) => r.toolUsage?.reworkCount)),
  };
}

function improvementTimeType(controlMean, harnessMean) {
  if (controlMean === null || harnessMean === null || controlMean === 0) return null;
  return ((controlMean - harnessMean) / controlMean) * 100;
}
function improvementRateType(controlMean, harnessMean) {
  if (controlMean === null || harnessMean === null || controlMean === 0) return null;
  return ((harnessMean - controlMean) / controlMean) * 100;
}

const runs = loadRuns();
const control = runs.filter((r) => r.mode === 'control');
const harness = runs.filter((r) => r.mode === 'harness');
const controlSummary = summarize(control);
const harnessSummary = summarize(harness);
const referenceOnly = control.length < MIN_RUNS_PER_MODE || harness.length < MIN_RUNS_PER_MODE;

const improvements = {
  durationSeconds: improvementTimeType(controlSummary.durationSeconds.mean, harnessSummary.durationSeconds.mean),
  claudeQuestionsTotal: improvementTimeType(controlSummary.claudeQuestionsTotal.mean, harnessSummary.claudeQuestionsTotal.mean),
  userInterventionsTotal: improvementTimeType(controlSummary.userInterventionsTotal.mean, harnessSummary.userInterventionsTotal.mean),
  verificationFailures: improvementTimeType(controlSummary.verificationFailures.mean, harnessSummary.verificationFailures.mean),
  completionRate: improvementRateType(controlSummary.completionRate.mean, harnessSummary.completionRate.mean),
  firstVerificationPassSeconds: improvementTimeType(
    controlSummary.firstVerificationPassSeconds.mean,
    harnessSummary.firstVerificationPassSeconds.mean
  ),
  reworkCount: improvementTimeType(controlSummary.reworkCount.mean, harnessSummary.reworkCount.mean),
};

const comparison = {
  generatedAt: new Date().toISOString(),
  totalRuns: runs.length,
  minRunsPerMode: MIN_RUNS_PER_MODE,
  referenceOnly,
  control: controlSummary,
  harness: harnessSummary,
  improvements,
  unreviewedRuns: runs.filter((r) => !r.quality?.reviewed).map((r) => `${r.mode}-run${r.run}`),
};

fs.mkdirSync(path.join(METRICS_DIR, 'reports'), { recursive: true });
writeJSON(path.join(METRICS_DIR, 'reports', 'comparison.json'), comparison);

function fmt(n, digits = 1) {
  return n === null || n === undefined ? 'N/A' : Number(n).toFixed(digits);
}
function pct(n) {
  return n === null || n === undefined ? 'N/A' : `${n >= 0 ? '+' : ''}${n.toFixed(1)}%`;
}

const rows = [
  ['전체 개발 시간(초)', controlSummary.durationSeconds, harnessSummary.durationSeconds, improvements.durationSeconds],
  ['Claude 질문 수', controlSummary.claudeQuestionsTotal, harnessSummary.claudeQuestionsTotal, improvements.claudeQuestionsTotal],
  ['사용자 개입 횟수', controlSummary.userInterventionsTotal, harnessSummary.userInterventionsTotal, improvements.userInterventionsTotal],
  ['검증 실패 횟수', controlSummary.verificationFailures, harnessSummary.verificationFailures, improvements.verificationFailures],
  ['요구사항 충족률(%)', controlSummary.completionRate, harnessSummary.completionRate, improvements.completionRate],
  [
    '최초 검증 통과까지(초)',
    controlSummary.firstVerificationPassSeconds,
    harnessSummary.firstVerificationPassSeconds,
    improvements.firstVerificationPassSeconds,
  ],
  ['재작업 횟수', controlSummary.reworkCount, harnessSummary.reworkCount, improvements.reworkCount],
];

let md = `# 하네스 효과 비교 보고서\n\n생성 시각: ${comparison.generatedAt}\n\n`;
md += referenceOnly
  ? `> **참고용 결과** — control(${control.length}회) 또는 harness(${harness.length}회) 표본이 ${MIN_RUNS_PER_MODE}회 미만입니다. 통계적 결론을 내리지 마세요.\n\n`
  : `표본: control ${control.length}회, harness ${harness.length}회\n\n`;

md += `| 지표 | control 평균 (중앙값 / 표준편차, n) | harness 평균 (중앙값 / 표준편차, n) | 개선율 |\n`;
md += `|---|---|---|---|\n`;
for (const [label, c, h, imp] of rows) {
  md += `| ${label} | ${fmt(c.mean)} (${fmt(c.median)} / ${fmt(c.stddev)}, n=${c.n}) | ${fmt(h.mean)} (${fmt(h.median)} / ${fmt(h.stddev)}, n=${h.n}) | ${pct(imp)} |\n`;
}

md += `\n## 표본 수\n- control: ${control.length}회\n- harness: ${harness.length}회\n`;

if (comparison.unreviewedRuns.length) {
  md += `\n## 주의 — quality 미검토 실행\n${comparison.unreviewedRuns.map((r) => `- ${r}`).join('\n')}\n\n이 실행들의 \`quality\` 지표는 아직 수동 검토(rubric.json 기준)가 반영되지 않았습니다. 완료율(\`completionRate\`)도 \`requirements\` 항목을 수동으로 채우기 전까지는 0으로 계산됩니다.\n`;
}

md += `\n## 개선율 계산식\n- 시간형 지표(작을수록 좋음): (control 평균 - harness 평균) / control 평균 × 100\n- 비율형 지표(클수록 좋음): (harness 평균 - control 평균) / control 평균 × 100\n`;

fs.writeFileSync(path.join(METRICS_DIR, 'reports', 'comparison.md'), md, 'utf8');

console.log(`[metrics:report] ${runs.length}개 실행(control ${control.length}, harness ${harness.length})으로 보고서 생성`);
console.log('[metrics:report] .metrics/reports/comparison.json, .metrics/reports/comparison.md');
