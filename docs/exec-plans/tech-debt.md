# 기술 부채

현재 코드와 맞지 않는 오래된 문서, 나중으로 미룬 개선 사항을 기록한다. `/cleanup`이 이 목록을 참고해 정리한다.

| 항목 | 발견일 | 우선순위 | 비고 |
|---|---|---|---|
| 실제 Supabase 프로젝트 연동 | 2026-07-22 | 높음 | `src/lib/backend/mockBackend.ts` → 실제 어댑터로 교체, `supabase/migrations/0001_init.sql` 적용. [DATABASE.md](../DATABASE.md) |
| 실제 OpenAI(분석) + 이미지 생성 API 연동 | 2026-07-22 | 높음 | `src/lib/ai/mockAdapter.ts` → 실제 어댑터, `supabase/functions/analyze-review` 배포·이미지 생성 함수 신설. [AI_GENERATION.md](../AI_GENERATION.md) |
| 배포 호스팅 플랫폼 미정 | 2026-07-22 | 중간 | [DEPLOYMENT.md](../DEPLOYMENT.md) |
| AI 재시도 횟수 제한/백오프 정책 없음 | 2026-07-22 | 중간 | 현재는 사용자가 수동으로 "다시 시도"만 가능. [RELIABILITY.md](../RELIABILITY.md) |
| 커스텀 작품 유형이 계정에 동기화되지 않음 | 2026-07-22 | 낮음 | 현재 브라우저 로컬에만 저장(`workTypeStore`). [DATABASE.md](../DATABASE.md) |
| `commit-guard.js`가 `test:e2e`를 강제하지 않음 | 2026-07-22 | 낮음 | E2E가 느려 커밋 게이트에서 제외 — 배포 전 수동 실행 필요. [TESTING.md](../TESTING.md) |
