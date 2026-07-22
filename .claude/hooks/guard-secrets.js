#!/usr/bin/env node
// PreToolUse guard for Write|Edit.
// Enforces CLAUDE.md invariants 1-2: no committed secrets, no OpenAI/service_role
// keys reachable from the client bundle.

let data = '';
process.stdin.on('data', (chunk) => (data += chunk));
process.stdin.on('end', () => {
  let input;
  try {
    input = JSON.parse(data || '{}');
  } catch {
    process.exit(0);
  }

  const file = input?.tool_input?.file_path;
  if (!file) process.exit(0);

  const norm = file.replace(/\\/g, '/');
  const base = norm.split('/').pop();

  const deny = (reason) => {
    process.stdout.write(
      JSON.stringify({
        hookSpecificOutput: {
          hookEventName: 'PreToolUse',
          permissionDecision: 'deny',
          permissionDecisionReason: reason,
        },
      })
    );
    process.exit(0);
  };

  // 1. Real env files are protected outright.
  const protectedEnvNames = new Set([
    '.env',
    '.env.local',
    '.env.production',
    '.env.development',
    '.env.staging',
  ]);
  if (protectedEnvNames.has(base)) {
    deny(
      `${base}은(는) 보호된 환경변수 파일입니다. .env.example을 대신 수정하고, 실제 값은 이 파일 밖(호스팅 환경변수, 로컬 셸)에서 직접 관리하세요.`
    );
  }

  // 2. Content-based checks only apply to source code files, so writing
  //    documentation *about* these risks (docs/SECURITY.md etc.) isn't blocked.
  const isCodeFile = /\.(ts|tsx|js|jsx|mjs|cjs)$/.test(norm);
  if (!isCodeFile) process.exit(0);

  const content = input?.tool_input?.content ?? input?.tool_input?.new_string ?? '';
  const isServerOnlyPath =
    /(^|\/)supabase\/functions\//.test(norm) || /(^|\/)server\//.test(norm);

  if (/sk-[A-Za-z0-9_-]{16,}/.test(content)) {
    deny(
      'API 키로 보이는 리터럴 문자열(sk-...)을 코드에 직접 작성하려고 합니다. 환경 변수로 분리하세요.'
    );
  }

  if (/dangerouslyAllowBrowser\s*:\s*true/.test(content)) {
    deny(
      "OpenAI SDK의 'dangerouslyAllowBrowser: true' 옵션은 브라우저에서 API 키를 노출시킵니다. OpenAI 호출은 supabase/functions/**(Edge Function) 등 서버 쪽에서만 하세요."
    );
  }

  if (/VITE_[A-Z0-9_]*?(OPENAI|SERVICE_ROLE)[A-Z0-9_]*/.test(content)) {
    deny(
      "VITE_ 접두사가 붙은 환경 변수는 클라이언트 번들에 그대로 노출됩니다. OpenAI 키/service_role 키는 VITE_ 접두사 없이 서버(Edge Function) 환경 변수로만 두세요."
    );
  }

  if (!isServerOnlyPath) {
    if (/from\s+['"]openai['"]/.test(content) || /new\s+OpenAI\s*\(/.test(content)) {
      deny(
        `${norm}은(는) 클라이언트 코드 경로로 보입니다. OpenAI SDK는 supabase/functions/**(Edge Function) 등 서버 쪽에서만 임포트하세요.`
      );
    }
    if (/service_role/i.test(content)) {
      deny(
        `${norm}에 'service_role' 키워드가 포함되어 있습니다. service_role 키는 클라이언트 코드에서 참조하면 안 됩니다.`
      );
    }
  }

  process.exit(0);
});
