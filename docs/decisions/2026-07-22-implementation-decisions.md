# 2026-07-22 초기 구현 결정 사항

- 배경: 오리지널 티켓 생성기 MVP를 처음부터 구현하면서(Vite 스캐폴딩 포함), 스택 문서(CLAUDE.md)에 적힌 일부 항목을 실제 구현 중 바꾸거나 구체화해야 했다. 실제 API 키가 없어 AI/Supabase는 전부 mock으로 구현했다.
- 결정:
  1. **Tailwind CSS 대신 순수 CSS + CSS 변수 토큰**을 사용한다(`src/styles/global.css`). Tailwind 임의값 문법이 "hex 하드코딩 금지" 불변식을 우회하기 쉽다고 판단했다.
  2. **AI/Supabase는 어댑터 패턴으로 분리**한다(`src/lib/ai`, `src/lib/backend`). 각각 `aiAdapter`/`backend` export 하나만 교체하면 실제 연동으로 전환 가능하다.
  3. **티켓 아트는 내부적으로 360×560 JPEG(품질 0.85)로 저장**한다. 원래 계획한 720×1120 PNG는 localStorage 용량(브라우저별 5~10MB)을 초과해 회원가입 시 게스트 티켓 이전 과정에서 `QuotaExceededError`가 발생했다(실제로 E2E 테스트에서 재현·확인함). 사용자가 내려받는 최종 파일은 여전히 PNG다(다운로드 시점에 새로 렌더링).
  4. **Playwright E2E는 Chromium 전용**으로 모바일/태블릿/데스크톱 뷰포트를 흉내낸다(WebKit 디바이스 프리셋 대신 viewport만 변경). 브라우저 엔진 자체보다 "동일 티켓 비율 유지"를 검증하는 것이 목적이라 브라우저 바이너리 설치 부담을 줄였다.
  5. **10개 브라우저 플로우를 하나의 순차 E2E 테스트로 작성**했다(`tests/e2e/flows.spec.ts`). Playwright는 테스트마다 새 브라우저 컨텍스트(빈 localStorage)를 쓰므로, 게스트 티켓 생성 → 보관함 → 로그인 동기화처럼 상태가 이어지는 플로우를 여러 테스트로 쪼개면 각 테스트가 선행 상태를 다시 만들어야 해서 번거롭고 실제 사용자 여정과도 멀어진다.
- 대안: Tailwind 유지 + 별도 린트 규칙으로 임의값 금지(설정 복잡도 증가로 기각). 실제 이미지 생성 API를 처음부터 붙이는 방안(API 키 없어 불가능, 요구사항에서도 mock 허용).
- 영향: 실제 Supabase/OpenAI 연동 시 `src/lib/backend`/`src/lib/ai`의 어댑터만 교체하면 되고, UI 컴포넌트는 변경할 필요가 없다. Tailwind가 필요해지면 `global.css`의 토큰 값을 `tailwind.config.ts`의 theme으로 그대로 옮길 수 있다.
- 상태: 유효
