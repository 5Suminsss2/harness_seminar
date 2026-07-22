---
name: deploy
description: 빌드와 환경변수를 확인한 뒤 배포한다. 사용자가 "배포해줘", "빌드해줘", "deploy"라고 요청하면 사용한다. 되돌리기 어려운 작업이므로 각 단계 전 사용자 확인이 필요하다.
---

# /deploy

배포는 되돌리기 어려운(hard-to-reverse) 작업이다. 각 단계를 진행하기 전 사용자에게 확인을 받는다.

1. **사전 확인**
   - 작업 트리가 깨끗한지, 배포하려는 브랜치/커밋이 의도한 것이 맞는지 확인한다.
   - `npm run typecheck && npm run lint && npm test && npm run build`가 모두 통과하는지 확인한다 (불변식 11).
   - 클라이언트 번들(`dist/`)에 `sk-`로 시작하는 문자열이나 `service_role`이 포함되지 않았는지 빌드 산출물을 grep으로 재확인한다.
   - 배포 대상 환경(Vercel/Netlify 등 호스팅 + Supabase 프로젝트)에 필요한 환경 변수가 실제로 설정되어 있는지 확인한다 (`docs/DEPLOYMENT.md`의 체크리스트). 값 자체를 로그나 대화에 출력하지 않는다.
   - Supabase Edge Function(OpenAI 호출부)이 함께 배포되어야 하는지 확인한다 (`supabase functions deploy`).
2. **빌드/배포 실행**: 실행 전 어떤 환경(스테이징/프로덕션)에 배포하는지 사용자에게 다시 확인받는다.
3. 완료 후 배포 버전/날짜/변경 요약을 `docs/decisions/` 또는 `docs/DEPLOYMENT.md`에 기록한다.

API 키/자격 증명은 호스팅 플랫폼의 환경변수 설정이나 Supabase secret으로 관리하고 저장소에 커밋하지 않는다.
