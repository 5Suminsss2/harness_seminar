#!/usr/bin/env node
// PreToolUse guard, filtered to `git commit` via settings.json "if".
// Enforces CLAUDE.md invariant 11 (lint/typecheck/test/build must pass before
// a change counts as done) and the "large/generated file" and "main branch"
// rules. No-ops gracefully before the project is scaffolded (no package.json).

const { execSync } = require('child_process');
const { existsSync, statSync, readFileSync } = require('fs');

function run(cmd) {
  try {
    return { ok: true, out: execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) };
  } catch (e) {
    return { ok: false, out: (e.stdout || '') + (e.stderr || '') };
  }
}

function output(decision, reason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: 'PreToolUse',
        permissionDecision: decision,
        permissionDecisionReason: reason,
      },
    })
  );
  process.exit(0);
}

let input = '';
process.stdin.on('data', (c) => (input += c));
process.stdin.on('end', () => {
  let parsed;
  try {
    parsed = JSON.parse(input || '{}');
  } catch {
    process.exit(0);
  }
  const command = parsed?.tool_input?.command || '';
  if (!/\bgit\s+commit\b/.test(command)) process.exit(0);

  // 1. Warn (don't silently block) on committing straight to main/master.
  const branchRes = run('git branch --show-current');
  const branch = branchRes.ok ? branchRes.out.trim() : '';
  if (branch === 'main' || branch === 'master') {
    output(
      'ask',
      `'${branch}' 브랜치에 직접 커밋하려고 합니다. 기능 브랜치를 만들어 작업하는 걸 권장합니다. 그래도 계속 진행할까요?`
    );
  }

  // 2. Validation gate — only if the project has been scaffolded.
  if (existsSync('package.json')) {
    let scripts = {};
    try {
      scripts = JSON.parse(readFileSync('package.json', 'utf8')).scripts || {};
    } catch {
      scripts = {};
    }
    for (const name of ['typecheck', 'lint', 'test', 'build']) {
      if (!scripts[name]) continue;
      const res = run(`npm run ${name} --silent`);
      if (!res.ok) {
        output(
          'deny',
          `커밋 전 검증(npm run ${name})이 실패했습니다. 통과할 때까지 이 변경은 완료로 간주하지 않습니다.\n\n${res.out.slice(-2000)}`
        );
      }
    }
  }

  // 3. Block large or generated assets from landing in the repo.
  const stagedRes = run('git diff --cached --name-only');
  if (stagedRes.ok) {
    const files = stagedRes.out.split('\n').map((f) => f.trim()).filter(Boolean);
    const generatedPatterns = [/^public\/generated/, /\/generated\//, /\.tmp\.(png|jpg|jpeg|webp)$/i];
    const flagged = [];
    for (const f of files) {
      if (generatedPatterns.some((p) => p.test(f))) {
        flagged.push(`${f} (생성된 자산으로 추정)`);
        continue;
      }
      if (existsSync(f)) {
        const size = statSync(f).size;
        if (size > 2 * 1024 * 1024) flagged.push(`${f} (${(size / 1024 / 1024).toFixed(1)}MB)`);
      }
    }
    if (flagged.length) {
      output(
        'deny',
        `대용량 또는 생성된 파일이 커밋에 포함되어 있습니다:\n${flagged.join('\n')}\n생성된 티켓 이미지는 Supabase Storage에 업로드하고 저장소에는 커밋하지 마세요. 정말 커밋해야 한다면 이유를 남기고 사용자 승인을 받으세요.`
      );
    }
  }

  process.exit(0);
});
