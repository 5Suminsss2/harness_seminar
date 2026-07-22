---
name: commit
description: 변경 사항을 점검하고 검증(typecheck/lint/test/build, 비밀키 노출, 대용량/생성 파일)한 뒤 커밋 메시지를 작성해 커밋한다. 사용자가 "커밋해줘", "commit"이라고 요청하면 사용한다.
---

# /commit

1. `git status`, `git diff`(staged + unstaged), `git log -5`로 현재 상태와 이 저장소의 커밋 메시지 컨벤션을 파악한다.
2. 다음을 점검하고, 위반이 있으면 커밋을 진행하지 말고 사용자에게 알린다:
   - staged 변경에 `.env` 등 실제 값 파일, 리터럴 API 키(`sk-...`), `service_role` 키가 포함되지 않았는가 (CLAUDE.md 불변식 1-2).
   - `ios/android` 같은 네이티브 산출물이 아니라 이 프로젝트라면 `public/generated/**` 등 생성된 티켓 이미지·대용량 파일이 포함되지 않았는가.
   - `npm run typecheck`, `npm run lint`, `npm test`, `npm run build`가 통과하는가. 아직 스캐폴딩 전이라 스크립트가 없다면 생략하고 그 사실을 사용자에게 알린다.
   - 위 검증은 `git commit` 실행 시 `commit-guard.js` PreToolUse hook이 한 번 더 기계적으로 강제한다 — hook이 막으면 그 이유를 사용자에게 그대로 전달한다.
3. `main`/`master` 브랜치에서 직접 커밋하려는 경우 hook이 확인을 요청한다 — 가능하면 기능 브랜치를 권한다.
4. 의도한 파일만 이름으로 지정해 `git add`한다 (`-A`, `.` 사용 금지).
5. Conventional Commits 스타일(`feat:`, `fix:`, `chore:`, `docs:`, `refactor:` 등)로, "무엇"보다 "왜"에 초점을 맞춘 1~2문장 메시지를 작성한다.
6. 커밋을 생성하고 `git status`로 결과를 확인한다.
7. 이번 커밋에 아키텍처·정책과 관련된 새로운 결정이 포함되어 있다면 `docs/decisions/`에, 오래된 문서가 코드와 안 맞으면 즉시 고치거나 `docs/exec-plans/tech-debt.md`에 기록하도록 상기시킨다 (불변식 10).

사용자가 명시적으로 요청하지 않는 한 push는 하지 않는다.
