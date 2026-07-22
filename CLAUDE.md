# CLAUDE.md

**오리지널 티켓 생성기** — 사용자가 영화·드라마·공연 등의 감상문을 쓰면 AI가 분위기·감정·색상·상징을 분석해 메가박스 오리지널 티켓 같은 소장용 티켓 디자인을 생성해 주는 웹서비스.

이 파일은 지도(map)다. 규칙을 여기 통째로 적지 않는다 — 상세는 각 절이 가리키는 `docs/*.md`와 Skills에서 점진적으로 공개한다.

## 목차
- [스택](#스택)
- [명령어](#명령어)
- [불변식 (Invariants)](#불변식-invariants)
- [코드 위치 지도](#코드-위치-지도)
- [작업 종류별 참고 지도](#작업-종류별-참고-지도)
- [Skills](#skills)
- [문서 지도](#문서-지도)
- [작업 시작 전 체크](#작업-시작-전-체크)

## 스택
React + TypeScript + Vite · 순수 CSS(CSS 변수 토큰, Tailwind 아님 — [DESIGN.md](docs/DESIGN.md) 결정 사항 참고) · Zustand · React Router · Supabase(Auth/DB/Storage/Edge Functions, 현재는 mock — [DATABASE.md](docs/DATABASE.md)) · OpenAI API(서버 경유, 현재는 mock — [AI_GENERATION.md](docs/AI_GENERATION.md))

## 명령어
- `npm run dev` — 개발 서버 (Vite)
- `npm run typecheck` — `tsc --noEmit`
- `npm run lint` — eslint
- `npm run format` — prettier --write
- `npm test` — Vitest 유닛 테스트
- `npm run test:e2e` — Playwright 브라우저 테스트 (mobile/tablet/desktop)
- `npm run build` — 프로덕션 빌드

## 불변식 (Invariants)
어기면 hook 또는 리뷰가 막아야 하는 규칙. 규칙은 강제될 때만 의미가 있다 — **구현 방식은 자유**(컴포넌트 내부 구현, 파일 분리, 네이밍, 애니메이션, 미리보기 구성, 라이브러리 선택, 테스트 방식 등).

| # | 규칙 | 강제 수단 |
|---|---|---|
| 1 | 비밀키·인증 정보는 저장소에 커밋하지 않는다 | `.gitignore`, PreToolUse hook |
| 2 | OpenAI 키·Supabase `service_role` 키는 브라우저(클라이언트 번들)에서 쓰지 않는다 | PreToolUse hook(`guard-secrets.js`), [SECURITY.md](docs/SECURITY.md) |
| 3 | 외부 API 응답은 애플리케이션 경계에서 검증한다 (스키마 파싱) | 코드 리뷰, [AI_GENERATION.md](docs/AI_GENERATION.md) |
| 4 | AI 분석/이미지 생성 실패를 정상 상태로 처리하지 않는다 (명시적 에러 상태 필요) | `/review`, [AI_GENERATION.md](docs/AI_GENERATION.md) |
| 5 | 감상문·생성 기록 접근 시 소유권을 검증한다 | Supabase RLS, [DATABASE.md](docs/DATABASE.md) |
| 6 | 서버 데이터와 UI 상태를 무분별하게 같은 Zustand 스토어에 섞지 않는다 | `/review`, [FRONTEND.md](docs/FRONTEND.md) |
| 7 | 공통 컴포넌트를 확인하지 않고 유사 컴포넌트를 새로 만들지 않는다 | `/new-component` |
| 8 | 작품 포스터·로고·배우 이미지 등 저작권 이미지를 무단 사용하지 않는다 | 프롬프트 규칙, [AI_GENERATION.md](docs/AI_GENERATION.md) |
| 9 | 특정 브랜드 디자인을 그대로 복제하지 않는다 (형식·감성만 참고) | [DESIGN.md](docs/DESIGN.md) |
| 10 | 기능 변경 시 관련 테스트와 문서를 함께 갱신한다 | `/review` 체크리스트 |
| 11 | lint/typecheck/test/build를 통과하지 않은 변경은 완료로 간주하지 않는다 | PreToolUse hook(`commit-guard.js`, `git commit` 시점), `/commit` |
| 12 | main 브랜치 직접 작업 | PreToolUse hook이 커밋 시점에 경고(ask) — 차단은 아님 |
| 13 | 대용량/생성된 이미지 파일을 잘못 커밋하지 않는다 | PreToolUse hook(`commit-guard.js`) |

## 코드 위치 지도
| 무엇 | 어디 |
|---|---|
| 페이지/라우트 | `src/pages/**` (React Router) |
| 공용 UI 컴포넌트 | `src/components/ui/**` |
| 도메인 컴포넌트 | `src/features/<domain>/**` |
| Zustand 스토어 | `src/stores/**` (서버 상태/UI 상태 분리, [FRONTEND.md](docs/FRONTEND.md)) |
| 백엔드 어댑터(Supabase 대응) | `src/lib/backend/**` — `backend` export 하나만 교체하면 mock→실제 Supabase 전환 |
| AI 어댑터(OpenAI 대응) | `src/lib/ai/**` — `aiAdapter` export 하나만 교체 |
| OpenAI 호출 (서버 전용, 실제 연동 시) | `supabase/functions/**` — 클라이언트(`src/`)에서 직접 호출 금지 |
| 공용 타입 | `src/types/**` |
| 디자인 토큰 | `src/styles/global.css` |

## 작업 종류별 참고 지도
| 작업 | 먼저 읽을 문서 | 사용할 Skill |
|---|---|---|
| 새 페이지/라우트 추가 | [FRONTEND.md](docs/FRONTEND.md), [PRODUCT.md](docs/PRODUCT.md) | `/new-page` |
| 새 기능 추가 | [ARCHITECTURE.md](docs/ARCHITECTURE.md), 관련 [product-specs](docs/product-specs/index.md) | `/new-feature` |
| AI/Supabase API 연동 | [AI_GENERATION.md](docs/AI_GENERATION.md), [DATABASE.md](docs/DATABASE.md), [SECURITY.md](docs/SECURITY.md) | `/new-api` |
| 공용 컴포넌트 추가 | [DESIGN.md](docs/DESIGN.md), [FRONTEND.md](docs/FRONTEND.md) | `/new-component` |
| 커밋/배포 | [TESTING.md](docs/TESTING.md), [DEPLOYMENT.md](docs/DEPLOYMENT.md) | `/commit`, `/deploy` |
| 정리/기술부채 | [exec-plans/tech-debt.md](docs/exec-plans/tech-debt.md) | `/cleanup` |
| 리뷰 | 전체 불변식 표(위) | `/review` |

## Skills
| 커맨드 | 용도 |
|---|---|
| `/commit` | 변경 점검·검증 후 커밋 메시지 작성 |
| `/review` | 보안·오류 처리·접근성·상태관리·API 키 노출 검토 |
| `/deploy` | 빌드·환경변수 확인 후 배포 (되돌리기 어려움 — 항상 확인 후 진행) |
| `/cleanup` | 죽은 코드·중복·오래된 문서·기술부채 정리 |
| `/new-page` | 신규 페이지·라우트 생성 |
| `/new-feature` | 기존 아키텍처에 맞는 신규 기능 추가 |
| `/new-api` | AI/Supabase API 연동 추가 |
| `/new-component` | 디자인 규칙에 맞는 공통 컴포넌트 생성 |

## 문서 지도
| 문서 | 내용 |
|---|---|
| [`docs/README.md`](docs/README.md) | 문서 전체 안내 |
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | 폴더 구조, 데이터 흐름 |
| [`docs/PRODUCT.md`](docs/PRODUCT.md) | 서비스 목적, 사용자 흐름, 회원/비회원 범위 |
| [`docs/DESIGN.md`](docs/DESIGN.md) | 티켓·UI 디자인 원칙, 토큰 |
| [`docs/FRONTEND.md`](docs/FRONTEND.md) | 라우팅, 컴포넌트 구조, 상태관리(Zustand) 컨벤션 |
| [`docs/AI_GENERATION.md`](docs/AI_GENERATION.md) | AI 프롬프트, 분석 스키마, 이미지 생성 규칙 |
| [`docs/DATABASE.md`](docs/DATABASE.md) | Supabase 스키마, RLS, 마이그레이션 |
| [`docs/SECURITY.md`](docs/SECURITY.md) | 키 관리, 경계 검증, 소유권 검증 |
| [`docs/TESTING.md`](docs/TESTING.md) | 테스트 전략 |
| [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) | 배포 절차, 환경변수 체크리스트 |
| [`docs/RELIABILITY.md`](docs/RELIABILITY.md) | 오류 처리, 재시도, 장애 대응 |
| [`docs/decisions/`](docs/decisions/index.md) | 아키텍처 결정 기록 (ADR) |
| [`docs/product-specs/`](docs/product-specs/index.md) | 기능별 상세 스펙 |
| [`docs/exec-plans/`](docs/exec-plans/tech-debt.md) | 진행 중/완료 작업 계획, 기술부채 |
| [`docs/references/`](docs/references/index.md) | 외부 서비스/API 레퍼런스 |
| [`docs/SESSION_LOG.md`](docs/SESSION_LOG.md) | Stop hook이 자동 기록하는 세션 요약(변경·검증·TODO) |

## 하네스 효과 측정
control(하네스 미적용)과 harness(하네스 적용) 개발을 비교 측정하는 시스템이 `.metrics/`에 있다. 서비스 코드/빌드와는 분리되어 있다. 규칙 전문은 [`.metrics/README.md`](.metrics/README.md) 참고.
```
npm run metrics:start -- --mode=control --run=1
npm run metrics:end
npm run metrics:report
```

## 작업 시작 전 체크
1. Supabase/OpenAI는 아직 실제 연동되지 않았다 — `src/lib/backend`, `src/lib/ai`가 각각 mock으로 동작한다. 전환 방법은 [DATABASE.md](docs/DATABASE.md), [AI_GENERATION.md](docs/AI_GENERATION.md) 참고.
2. hook은 1차 방어선이다. 최종 판단은 사람 또는 `/review`가 한다.
3. 현재 코드와 맞지 않는 오래된 문서를 발견하면 즉시 고치거나 [`docs/exec-plans/tech-debt.md`](docs/exec-plans/tech-debt.md)에 기록한다 — 방치하지 않는다.
4. 새 규칙이 필요하면 이 파일이 아니라 해당 `docs/*.md`에 적고, 여기에는 표 한 줄만 추가한다.
