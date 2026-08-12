# 테스트 전략

## 프레임워크
- 유닛 테스트: **Vitest** + `@testing-library/react`(jsdom 환경), `tests/unit/`.
- 브라우저 E2E: **Playwright**, `tests/e2e/`. 세 프로젝트(mobile 390×844 / tablet 834×1112 / desktop 1440×900)가 모두 Chromium으로 동일 스펙을 돌린다 (`playwright.config.ts`).

## 현재 커버리지
유닛 (`npm test`):
- `analysisSchema.test.ts` — zod 스키마가 유효/무효 분석 결과를 정확히 통과·거부하는지, 누락 필드를 조용히 채우지 않는지.
- `mockAiAdapter.test.ts` — 분석이 스키마를 만족하는지, 동일 입력에 결정적인지, 강제 실패 트리거가 재시도 가능한 에러를 던지는지.
- `mockBackend.test.ts` — 가입/로그인 실패 케이스, 소유권 불일치 시 저장/조회/삭제가 막히는지(정상 경로 + 위조 데이터 방어 케이스 모두).
- `ticketDraftStore.test.ts` — 생성 플로우 상태가 단계 이동에 따라 올바르게 유지/초기화되는지.

E2E (`npm run test:e2e`) — `tests/e2e/flows.spec.ts` 하나가 뷰포트별로 10개 플로우를 순서대로 검증하고 각 단계 스크린샷을 `test-results/screenshots/<project>/`에 남긴다: 홈 → 감상문 입력/유효성 검사 → AI 분석 로딩/결과 → 티켓 미리보기 → 이미지 저장(다운로드 이벤트 검증)/공유하기 폴백(Web Share·클립보드 미지원 시 다운로드 + 안내 문구) → 보관함/필터 → 상세/공유하기 성공(Web Share API mock) → 분석 실패/재시도 → 게스트 로컬 저장 → 로그인 동기화.

캔버스 픽셀 렌더링(`generateTicketArt`) 자체는 jsdom에 canvas 구현이 없어 유닛 테스트로 검증하지 않고, 실제 Chromium이 실행되는 Playwright E2E(스크린샷)로만 검증한다 — 의도적인 역할 분담이다.

## 실행
- `npm run typecheck` / `npm run lint` / `npm test` / `npm run build` — 커밋 전 4종 세트.
- `npm run test:e2e` — 브라우저 검증. `npx playwright show-report`로 HTML 리포트 확인 가능(단, `playwright-report/`는 커밋 대상이 아님).

## 기준
불변식 11: lint/typecheck/test/build를 통과하지 않은 변경은 완료로 간주하지 않는다. `git commit` 시 `commit-guard.js` hook이 이를 기계적으로 강제한다 (`test:e2e`는 시간이 오래 걸려 이 hook에는 포함하지 않았다 — 수동/배포 전 실행).
