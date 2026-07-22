# Supabase 데이터 계층

## 목적
스키마, RLS 정책, 마이그레이션 이력을 기록한다. 실제 URL/키 값은 이 문서에 적지 않는다 — 환경 변수 이름만 기록한다.

## 환경 변수
| 이름 | 위치 | 클라이언트 노출 |
|---|---|---|
| `VITE_SUPABASE_URL` | 클라이언트 | 노출됨 (정상 — public URL) |
| `VITE_SUPABASE_ANON_KEY` | 클라이언트 | 노출됨 (정상 — RLS로 보호) |
| `OPENAI_API_KEY` | Edge Function 전용 | 노출 금지 |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge Function 전용 | 노출 금지 — RLS 우회 |

## 스키마
> TODO: 테이블 스키마(예: `tickets`, `reviews`, `users` 확장 프로필)가 아직 정해지지 않았다.

## RLS 정책
- 원칙: 사용자는 자신의 감상문·생성 기록만 조회·수정·삭제할 수 있다 (CLAUDE.md 불변식 5).
> TODO: 테이블별 구체적인 RLS 정책 SQL은 스캐폴딩 이후 작성한다.

## 마이그레이션
`supabase/migrations/`에 SQL로 관리한다. 마이그레이션을 추가하면 이 표에 한 줄 추가한다.

| 파일 | 날짜 | 요약 |
|---|---|---|
| (작성 예정) | | |
