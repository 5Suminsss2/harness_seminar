# 프론트엔드 (React + Vite)

## 라우팅 (React Router)
| 경로 | 페이지 | 인증 필요 |
|---|---|---|
| `/` | `HomePage` — 소개, CTA, 최근 생성 티켓 | 아니오 |
| `/create` | `TicketCreatePage` → `TicketCreateFlow` (유형 선택→작품명→감상문→분석→미리보기) | 아니오 (게스트도 생성 가능) |
| `/archive` | `ArchivePage` → `ArchiveList` (필터/정렬) | 아니오 (게스트는 로컬 저장분만) |
| `/tickets/:id` | `TicketDetailPage` → `TicketDetailView` | 아니오 (자신의/게스트 티켓만 실제로 보임) |
| `/login` | `LoginPage` | 아니오 |
| `/signup` | `SignupPage` | 아니오 |
| `/settings` | `SettingsPage` — 미로그인 시 로그인 안내로 대체 | 예 |
| `*` | `NotFoundPage` | 아니오 |

## 컴포넌트 구조
- `src/components/ui/` — 공용 컴포넌트. 새 컴포넌트를 만들기 전에 항상 여기를 먼저 확인한다.
- `src/features/<domain>/` — 도메인 전용 컴포넌트/로직 (`ticket-create`, `ticket-preview`, `ticket-detail`, `archive`, `auth`, `settings`).
- `src/pages/` — 라우트에 매핑되는 얇은 래퍼. 로직은 `features/`에 둔다.

### 공용 컴포넌트 인벤토리 (`src/components/ui/`)
| 컴포넌트 | 용도 |
|---|---|
| `Button` | variant(primary/secondary/ghost/danger), 아이콘 슬롯 |
| `TextInput` | 라벨/힌트/에러 포함 텍스트 입력 |
| `TextArea` | 글자수 카운터 포함 (감상문 입력에 사용) |
| `Select` | 라벨 포함 select |
| `LoadingState` | 스피너 + 라벨 (`role="status"`) |
| `EmptyState` | 빈 화면 (아이콘/제목/설명/액션) |
| `ErrorState` | 오류 화면 (`role="alert"`, 재시도 버튼) |
| `Icon.tsx`의 아이콘 세트 | `useIconProps` 훅 기반, 크기/색상 통일 (`docs/DESIGN.md`) |

## 상태 관리 (Zustand)
- 서버에서 온 데이터(캐시)와 순수 UI 상태(모달 열림 여부, 폼 입력값 등)는 **다른 스토어 또는 슬라이스**로 분리한다 (CLAUDE.md 불변식 6).

| 스토어 | 종류(서버/UI) | 책임 |
|---|---|---|
| `authStore` | 서버 | 현재 세션(`AuthUser`), 로그인/회원가입/로그아웃/탈퇴 — `lib/backend` 호출 |
| `ticketDataStore` | 서버 캐시 | 저장된 티켓 목록(백엔드 또는 게스트 로컬), CRUD |
| `ticketDraftStore` | UI | "티켓 만들기" 진행 중인 폼 상태(단계, 입력값, 분석/생성 상태) — 저장 완료 시 `reset()` |
| `archiveUiStore` | UI | 보관함 필터(작품 유형)/정렬 선택 |
| `workTypeStore` | 로컬 영속(UI에 가까움) | 작품 유형 목록(기본 + 사용자 추가), `zustand/persist`로 localStorage 저장 |

## 반응형 기준
Playwright 브라우저 테스트 기준 (`playwright.config.ts`):

| 이름 | 너비 × 높이 |
|---|---|
| mobile | 390 × 844 |
| tablet | 834 × 1112 |
| desktop | 1440 × 900 |

CSS는 별도 미디어쿼리 브레이크포인트보다 `var(--ticket-max-width)`/유동 그리드(`repeat(auto-fill, minmax(...))`)로 대응한다 — 티켓 비율(`--ticket-aspect-ratio`)은 모든 너비에서 동일하게 유지된다.
