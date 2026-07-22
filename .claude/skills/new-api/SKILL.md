---
name: new-api
description: AI(OpenAI) 또는 Supabase API 연동 기능을 추가한다. 키 노출 금지, 서버 경유, 응답 스키마 검증을 강제한다. 사용자가 "API 연동해줘", "new-api"라고 요청하면 사용한다.
---

# /new-api

1. **경계를 먼저 정한다**: OpenAI 호출은 반드시 `supabase/functions/**`(Edge Function) 등 서버 쪽에서만 한다. 클라이언트(`src/`)에서 OpenAI SDK를 직접 임포트하거나 키를 참조하지 않는다 (불변식 2 — PreToolUse hook이 기계적으로 차단한다).
2. Supabase 접근은 `service_role` 키가 아니라 RLS가 적용된 사용자 세션 기준으로 한다. `service_role`이 필요한 관리자성 작업이면 반드시 서버(Edge Function)에서만 사용한다.
3. 외부 응답(OpenAI 분석 결과, Supabase 쿼리 결과)은 애플리케이션 경계에서 스키마로 검증한다 — 누락/형식 오류 시 조용히 기본값으로 대체하지 말고 재시도 또는 명시적 에러 상태로 처리한다 (불변식 3, 4).
4. 실패 상태(네트워크 오류, 스키마 불일치, rate limit 등)를 UI에서 어떻게 보여줄지 설계한다 (`docs/RELIABILITY.md`).
5. 새 환경 변수가 필요하면 `.env.example`에 이름만 추가하고(값은 넣지 않음), `docs/SECURITY.md`에 키의 성격(클라이언트 노출 가능 여부)을 명시한다.
6. AI 연동이면 프롬프트와 응답 스키마를 `docs/AI_GENERATION.md`에 기록한다. Supabase 연동이면 스키마/RLS 변경을 `docs/DATABASE.md`에 기록한다.
7. 완료 전 `npm run typecheck`, `npm run lint`, `npm test`가 통과하는지 확인한다.
