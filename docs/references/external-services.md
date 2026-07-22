# 외부 서비스 레퍼런스

실제 키 값은 절대 이 문서에 적지 않는다 — 서비스 이름, 용도, 관련 문서 링크만 기록한다.

## OpenAI API
- 용도: 감상문 분석, 티켓 이미지 생성
- 호출 위치: `supabase/functions/**` (서버 전용 — [SECURITY.md](../SECURITY.md))
- 관련 문서: [AI_GENERATION.md](../AI_GENERATION.md)

## Supabase
- 용도: 인증, DB(감상문/티켓 저장), Storage(티켓 이미지), Edge Functions
- 관련 문서: [DATABASE.md](../DATABASE.md), [SECURITY.md](../SECURITY.md)

> TODO: 실제 프로젝트 리전, 플랜, OpenAI 모델 버전 등 세부 사항은 계정 생성 후 기록한다.
