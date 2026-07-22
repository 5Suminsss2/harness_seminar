---
name: new-feature
description: 새로운 기능을 기존 아키텍처에 맞게 추가한다. 사용자가 "기능 추가해줘", "new-feature"라고 요청하면 사용한다.
---

# /new-feature

1. `docs/ARCHITECTURE.md`와 관련 `docs/product-specs/`를 먼저 읽고 기존 구조에 맞는 위치(페이지/컴포넌트/스토어/API 계층 중 어디에 속하는지)를 파악한다.
2. 기존 공용 컴포넌트·유틸·스토어를 먼저 확인한다 — 유사한 것이 있으면 재사용하거나 확장한다 (불변식 7).
3. 서버 데이터와 UI 상태를 분리해서 설계한다 (`docs/FRONTEND.md`).
4. AI 또는 Supabase 연동이 필요하면 직접 구현하지 말고 `/new-api`를 사용한다.
5. 기능에 맞는 테스트를 함께 작성한다 (`docs/TESTING.md`).
6. 사용자에게 보이는 동작이 바뀌면 `docs/product-specs/`의 관련 문서를 갱신한다. 새로운 스펙이면 `docs/product-specs/index.md`에 항목을 추가한다.
7. 아키텍처적으로 의미 있는 선택(예: 새 라이브러리 도입, 데이터 흐름 변경)을 했다면 `docs/decisions/`에 ADR을 남긴다 (`docs/decisions/template.md` 사용).
8. 완료 전 `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`가 통과하는지 확인한다 (불변식 11).
