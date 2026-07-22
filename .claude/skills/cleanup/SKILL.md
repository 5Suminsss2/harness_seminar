---
name: cleanup
description: 사용하지 않는 코드, 중복 코드, 오래된 문서와 기술 부채를 정리한다. 사용자가 "정리해줘", "cleanup"이라고 요청하면 사용한다.
---

# /cleanup

1. 미사용 export/파일을 탐색한다 (예: `npx knip`, 또는 grep으로 참조 확인). 삭제 전 실제로 미사용인지 재확인한다.
2. 중복 컴포넌트/로직을 찾는다 — 특히 `src/components/ui/`에 유사한 것이 이미 있는데 도메인 코드에서 따로 만든 경우 (불변식 7).
3. 미사용 의존성을 확인한다 (`package.json`의 dependency vs 실제 import). 제거는 사용자 확인 후 진행한다.
4. `docs/` 전체를 훑어 현재 코드와 맞지 않는 내용을 찾는다. 즉시 고칠 수 있으면 고치고, 크거나 우선순위가 낮으면 `docs/exec-plans/tech-debt.md`에 기록한다.
5. `npm run lint -- --fix`, `npm run format`으로 포맷/린트를 자동 수정한다.
6. 다음은 정리 대상에서 제외한다: `.env.example`, `public/generated/**`(생성된 티켓 이미지), `docs/decisions/`(과거 결정은 삭제하지 않고 "폐기됨"으로 표시).
7. 정리 후 `npm run typecheck`, `npm test`, `npm run build`가 여전히 통과하는지 확인하고 변경 요약을 보고한다.
