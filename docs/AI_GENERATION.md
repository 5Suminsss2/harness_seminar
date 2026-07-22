# AI 생성 (프롬프트 · 스키마 · 이미지)

## 원칙
- OpenAI 호출은 반드시 `supabase/functions/**`(Edge Function)에서만 한다. 클라이언트가 OpenAI 키를 직접 갖지 않는다 (CLAUDE.md 불변식 2). `.claude/hooks/guard-secrets.js`가 `src/`에서 `openai` 임포트를 기계적으로 차단한다.
- 감상문 분석 결과는 정해진 스키마로 파싱/검증한 뒤 사용한다. 누락되거나 스키마와 다르면 조용히 기본값으로 대체하지 않고, 재시도하거나 사용자에게 명확한 에러 상태로 보여준다 (불변식 3, 4 — [RELIABILITY.md](RELIABILITY.md)).
- 작품 포스터, 배우 얼굴, 공식 로고 등 저작권이 있는 이미지를 그대로 재현하도록 요청하지 않는다 (불변식 8).
- 특정 브랜드(메가박스 등)의 실제 티켓 디자인을 그대로 복제하도록 요청하지 않는다 — 형식/감성만 참고한다 (불변식 9, [DESIGN.md](DESIGN.md)).

## 현재 구현 상태 — Mock

**실제 OpenAI 연동은 아직 되어 있지 않다.** `src/lib/ai/mockAdapter.ts`가 `AiAdapter` 인터페이스(`src/lib/ai/types.ts`)를 구현해 클라이언트에서 직접 분석/이미지 생성을 시뮬레이션한다. 전환은 `src/lib/ai/index.ts`의 `aiAdapter` export 한 곳만 바꾸면 된다.

실제 연동 시 해야 할 일:
1. `supabase/functions/analyze-review/index.ts` (레퍼런스 구현 포함, 미배포)를 실제 프로젝트에 배포하고 `OPENAI_API_KEY`를 Supabase Edge Function 시크릿으로 설정한다.
2. 이미지 생성 함수(`supabase/functions/generate-ticket-art/` 등, 아직 미작성)를 추가하고 사용할 이미지 생성 API를 정한다 — TODO.
3. `src/lib/ai/index.ts`의 `aiAdapter`를 Edge Function을 호출하는 구현으로 교체한다.

## 분석 스키마

`src/lib/ai/schema.ts`의 zod 스키마가 유일한 소스다:

| 필드 | 타입 | 제약 |
|---|---|---|
| `mood` | string | 1~40자 |
| `emotion` | string | 1~40자 |
| `colors` | `[string, string, string]` | 각 `#RRGGBB` 형식의 hex 3개 |
| `symbols` | string[] | 1~5개, 각 1~20자 |
| `summary` | string | 1~80자 |

스키마 검증 실패(`AnalysisSchemaError`) 또는 요청 실패(`AiRequestError`)는 절대 기본값으로 대체하지 않고 `AnalysisStep`/`PreviewStep`이 에러 상태 + 재시도 버튼으로 처리한다 (`src/features/ticket-create/AnalysisStep.tsx`, `PreviewStep.tsx`).

## 프롬프트

Mock 어댑터는 실제 LLM 호출 없이 감상문 텍스트를 해시해 결정적으로 무드/감정/색상/상징을 고른다(`src/lib/ai/mockAdapter.ts`) — 동일 입력에는 항상 동일한 분석 결과를 반환한다.

실제 연동용 시스템 프롬프트(레퍼런스, `supabase/functions/analyze-review/index.ts`에 동일 내용 포함):

```
당신은 감상문을 분석해 아래 JSON 스키마로만 답하는 분석기입니다.
- mood: 작품 전체의 분위기를 한 단어/짧은 구로
- emotion: 감상문에서 느껴지는 핵심 감정
- colors: 분위기를 표현하는 hex 색상 3개
- symbols: 시각적으로 표현할 수 있는 추상적 상징 1~5개 (실존 인물/로고/포스터 요소 금지)
- summary: 80자 이내 한 줄 요약
반드시 유효한 JSON만 출력하세요. 다른 텍스트를 덧붙이지 마세요.
```

사용자 감상문 원문은 이 문서/로그 어디에도 예시로 남기지 않는다 (`docs/SECURITY.md`).

## 이미지 생성

- **원칙**: 생성 이미지는 분석된 감정/상징을 추상적으로 재해석한다 — 실제 작품 이미지·인물·로고를 재현하지 않고, 작품명이나 문장 등 텍스트를 이미지에 직접 삽입하지 않는다(텍스트는 `TicketBack` 컴포넌트가 HTML/CSS로 별도 렌더링, [FRONTEND.md](FRONTEND.md)).
- **현재 구현(Mock)**: `mockAdapter.ts`의 `drawAbstractArt()`가 canvas 2D API로 그라데이션 + 추상 도형을 그려 360×560 JPEG(품질 0.85) data URL을 반환한다. PNG가 아니라 JPEG로 인라인 저장하는 이유는 순전히 mock 백엔드가 localStorage(수 MB 한도)에 저장하기 때문이며, 사용자가 실제로 내려받는 최종 파일은 항상 PNG다(`src/features/ticket-preview/exportTicketImage.ts`가 다운로드 시점에 `canvas.toDataURL('image/png')`로 새로 생성).
- **변형 선택**: `variantSeed`를 바꿔가며 재요청하면 결정적 PRNG(mulberry32)로 다른 도형 배치가 나온다 — "다시 생성" 버튼이 이를 트리거한다(`PreviewStep.tsx`).
- **실제 연동 시**: OpenAI Image API(또는 다른 이미지 생성 API) 선택, 해상도, Supabase Storage 저장 방식은 TODO — 결정되면 이 절과 [DATABASE.md](DATABASE.md)의 storage 절을 갱신한다.

## 실패 처리

- API 실패/타임아웃, rate limit, 스키마 불일치는 각각 `AiRequestError`/`AnalysisSchemaError`로 구분해 다룬다 ([RELIABILITY.md](RELIABILITY.md)).
- Mock 어댑터는 감상문 텍스트에 `강제실패`라는 문자열이 포함되면 결정적으로 실패를 시뮬레이션한다(`FORCE_FAILURE_TRIGGER`, `mockAdapter.ts`) — 재시도 UI를 수동/E2E 테스트로 검증할 때 사용한다. 실제 연동 시에는 제거하거나 서버 전용 테스트 플래그로 옮긴다.
- 재시도 횟수 제한/백오프 정책은 아직 없다(사용자가 수동으로 "다시 시도" 버튼을 누르는 방식만 구현됨) — TODO.
