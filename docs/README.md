# docs/ 안내

이 폴더는 `CLAUDE.md`가 가리키는 상세 문서 모음이다. `CLAUDE.md`는 지도이고, 실제 규칙/스펙/근거는 여기에 있다.

## 문서 목록
| 문서 | 내용 |
|---|---|
| [ARCHITECTURE.md](ARCHITECTURE.md) | 폴더 구조, 데이터 흐름 |
| [PRODUCT.md](PRODUCT.md) | 서비스 목적, 사용자 흐름, 회원/비회원 범위 |
| [DESIGN.md](DESIGN.md) | 티켓·UI 디자인 원칙, 토큰 |
| [FRONTEND.md](FRONTEND.md) | 라우팅, 컴포넌트, 상태관리 컨벤션 |
| [AI_GENERATION.md](AI_GENERATION.md) | AI 프롬프트, 분석 스키마, 이미지 생성 규칙 |
| [DATABASE.md](DATABASE.md) | Supabase 스키마, RLS, 마이그레이션 |
| [SECURITY.md](SECURITY.md) | 키 관리, 경계 검증, 소유권 검증 |
| [TESTING.md](TESTING.md) | 테스트 전략 |
| [DEPLOYMENT.md](DEPLOYMENT.md) | 배포 절차, 환경변수 체크리스트 |
| [RELIABILITY.md](RELIABILITY.md) | 오류 처리, 재시도, 장애 대응 |
| [decisions/](decisions/index.md) | 아키텍처 결정 기록 (ADR) |
| [product-specs/](product-specs/index.md) | 기능별 상세 스펙 |
| [exec-plans/](exec-plans/tech-debt.md) | 진행 중/완료 작업 계획, 기술부채 |
| [references/](references/index.md) | 외부 서비스/API 레퍼런스 |
| [SESSION_LOG.md](SESSION_LOG.md) | Stop hook이 자동 기록하는 세션 요약 |

## 문서 유지 규칙
- 코드와 맞지 않는 문서를 발견하면 발견 즉시 고치거나, 당장 못 고치면 [exec-plans/tech-debt.md](exec-plans/tech-debt.md)에 기록한다.
- 새 불변식/규칙은 `CLAUDE.md`가 아니라 해당 문서에 적고, `CLAUDE.md`에는 표 한 줄과 링크만 추가한다.
