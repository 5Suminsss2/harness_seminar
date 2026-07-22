# Supabase 데이터 계층

## 목적
스키마, RLS 정책, 마이그레이션 이력을 기록한다. 실제 URL/키 값은 이 문서에 적지 않는다 — 환경 변수 이름만 기록한다.

## 현재 구현 상태 — Mock

**실제 Supabase 프로젝트는 아직 연결되어 있지 않다.** `src/lib/backend/mockBackend.ts`가 `TicketBackend` 인터페이스(`src/lib/backend/types.ts`)를 localStorage로 구현한다. 전환은 `src/lib/backend/index.ts`의 `backend` export 한 곳만 바꾸면 된다.

- 인증은 `otg_mock_users`/`otg_mock_session` 키에 이메일/평문 비밀번호로 저장한다 — **mock 전용**이며 브라우저 밖으로 나가지 않는다는 전제하에만 허용된다. 실제 백엔드에서는 절대 평문 비밀번호를 저장하지 않는다.
- 티켓은 사용자별로 `otg_mock_tickets_<ownerId>` 키에 저장해 물리적으로 네임스페이스를 분리하고, `saveTicket`/`getTicket`/`deleteTicket`은 호출자의 `ownerId`와 티켓의 `ownerId`가 다르면 `OwnershipError`를 던진다 — 실제 RLS가 하는 소유권 검증을 mock에서도 동일하게 강제한다(`tests/unit/mockBackend.test.ts`로 검증).
- 티켓 아트 이미지는 (localStorage 용량 문제로) 작은 JPEG data URL로 인라인 저장한다 — 실제 Supabase Storage라면 별도 버킷에 저장하고 경로만 레코드에 남겨야 한다.

## 환경 변수
| 이름 | 위치 | 클라이언트 노출 |
|---|---|---|
| `VITE_SUPABASE_URL` | 클라이언트 | 노출됨 (정상 — public URL) |
| `VITE_SUPABASE_ANON_KEY` | 클라이언트 | 노출됨 (정상 — RLS로 보호) |
| `OPENAI_API_KEY` | Edge Function 전용 | 노출 금지 |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge Function 전용 | 노출 금지 — RLS 우회 |

실제 연동 전까지는 위 변수 중 어느 것도 설정되어 있지 않다. `.env.example`에 이름만 기록되어 있다.

## 스키마 (레퍼런스, 미적용)

`supabase/migrations/0001_init.sql`에 실제 스키마 SQL이 있다 (아직 실행되지 않음 — 실제 프로젝트 연결 후 `supabase db push`).

| 테이블 | 컬럼 | 비고 |
|---|---|---|
| `public.tickets` | `id, owner_id, work_type_id, work_type_label, title, review_text, analysis(jsonb), art_variant_seed, art_storage_path, created_at` | `analysis`는 [AI_GENERATION.md](AI_GENERATION.md) 스키마와 동일 |
| `storage.buckets.ticket-art` | — | 티켓 아트 파일용 비공개 버킷 |

`work_type`(작품 유형)은 현재 클라이언트 로컬(`useWorkTypeStore`, `localStorage`)에만 저장된다 — 사용자가 추가한 커스텀 유형을 계정에 동기화할지는 TODO.

## RLS 정책
- 원칙: 사용자는 자신의 감상문·생성 기록만 조회·수정·삭제할 수 있다 (CLAUDE.md 불변식 5).
- `0001_init.sql`의 `tickets_select_own`/`tickets_insert_own`/`tickets_update_own`/`tickets_delete_own` 정책이 모두 `auth.uid() = owner_id`를 강제한다.
- `storage.objects`의 `ticket_art_owner_rw` 정책은 스토리지 경로의 첫 폴더가 `auth.uid()`와 일치할 때만 읽기/쓰기를 허용한다 (예: `<uid>/<ticket-id>.png`).

## 마이그레이션
`supabase/migrations/`에 SQL로 관리한다. 마이그레이션을 추가하면 이 표에 한 줄 추가한다.

| 파일 | 날짜 | 요약 |
|---|---|---|
| `0001_init.sql` | 2026-07-22 | `tickets` 테이블, RLS 정책, `ticket-art` 스토리지 버킷 (레퍼런스 — 미실행) |
