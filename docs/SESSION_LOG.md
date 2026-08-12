# 세션 로그

Stop hook이 세션 종료 시 실질적인 변경이 있었던 세션에 한해 (1) 변경 요약 (2) 검증 결과 (3) 남은 작업을 최신순(위)으로 자동 기록한다. 수동 편집도 가능하다.

## 2026-07-27 (SNS 공유 기능)

- **변경 요약**: 티켓 미리보기(`PreviewStep.tsx`)·상세(`TicketDetailView.tsx`) 화면에 "공유하기" 버튼 추가. 신규 `src/features/ticket-preview/shareTicketImage.ts`가 "이미지 저장"(720×2280 앞+뒷면 합본)과 별개로 1080×1920(9:16, 인스타그램 스토리 비율) 앞면 아트 중심 공유 이미지를 새로 렌더링하고, `navigator.share`(파일 공유) → `navigator.clipboard.write`(이미지 복사) → PNG 다운로드 순으로 폴백한다. 신규 `TicketShareButton.tsx`가 두 화면에서 공유 로직·상태 메시지를 공유(재사용)하며, 성공/취소/미지원 폴백/생성 실패를 모두 `ShareError`로 구분해 화면에 명시적으로 표시(조용한 무시 없음, CLAUDE.md 불변식 4). `Icon.tsx`에 `ShareIcon`, `ticket-preview.css`에 상태 메시지 스타일 추가. `docs/product-specs/ticket-generation.md`·`docs/TESTING.md` 갱신.
- **검증 결과**: `typecheck`·`lint`·`test`(vitest 18개)·`build` 전부 통과. `tests/e2e/flows.spec.ts`에 공유 폴백(Web Share·클립보드 미지원 시 다운로드 이벤트 검증)과 공유 성공(Web Share API mock) 서브플로우를 추가했으나, 이번 커밋 시점 기준 `npm run test:e2e`는 재실행하지 않았고 `test-results/screenshots/`의 증거 스크린샷(신규 `05b-share-fallback`/`07b-share-success` 포함)도 아직 커밋되지 않았다.
- **남은 작업(TODO)**: `npm run test:e2e`를 재실행해 mobile/tablet/desktop 3개 뷰포트 통과 여부를 확인하고 증거 스크린샷을 커밋할 것. 실제 Web Share API 지원 브라우저(모바일 Safari/Chrome 등)에서의 수동 검증은 아직 하지 않음(Playwright는 네이티브 공유 시트를 mock으로 대체). 공유 이미지 레이아웃(그라디언트/텍스트 배치)에 대한 디자인 리뷰 없음 — 필요 시 `docs/DESIGN.md` 갱신.

## 2026-07-22 15:00 (커밋 3de52cf)

- **변경 요약**: Vite+React+TS로 오리지널 티켓 생성기 MVP를 처음부터 구현. 라우팅(홈/티켓 만들기/보관함/상세/로그인/회원가입/설정), Zustand 스토어(서버 상태·UI 상태 분리), 감상문→AI 분석→앞뒤 2면 티켓 아트 생성→미리보기→PNG 저장→보관함 저장 전체 플로우. AI(`src/lib/ai`)와 Supabase(`src/lib/backend`)는 어댑터 패턴으로 완전 mock 처리, 실제 연동 지점은 각 어댑터 교체 한 곳으로 한정. 비로그인 로컬 저장 + 로그인 시 자동 동기화, 소유권 검증, 첫 실행 예시 티켓 자동 시드 구현. `docs/AI_GENERATION.md`, `docs/DATABASE.md`, `docs/FRONTEND.md`, `docs/PRODUCT.md`, `docs/DESIGN.md`, `docs/TESTING.md`, `docs/product-specs/*`, `docs/decisions/`, `docs/exec-plans/tech-debt.md` 갱신.
- **검증 결과**: `typecheck`·`lint`·`test`(vitest 18개)·`build` 전부 통과. Playwright E2E(`tests/e2e/flows.spec.ts`)로 mobile(390×844)/tablet(834×1112)/desktop(1440×900) 3개 뷰포트에서 요구된 10개 브라우저 플로우 전부 통과, 스크린샷 36장을 `test-results/screenshots/`에 커밋. 진행 중 회원가입 시 localStorage 용량 초과(`QuotaExceededError`) 버그를 실제로 재현·발견해 티켓 아트 저장 크기를 줄여 수정(`docs/decisions/2026-07-22-implementation-decisions.md`).
- **남은 작업(TODO)**: 실제 Supabase 프로젝트 연동, 실제 OpenAI 분석/이미지 생성 연동, 배포 호스팅 플랫폼 미정, AI 재시도 횟수 제한/백오프 정책 없음, 커스텀 작품 유형이 계정에 동기화되지 않음, `commit-guard.js`가 `test:e2e`는 강제하지 않음(배포 전 수동 실행 필요) — 전부 `docs/exec-plans/tech-debt.md`에 정리됨. 원래 스택의 Tailwind CSS는 순수 CSS 토큰으로 대체함(사유는 decisions 문서 참고).
