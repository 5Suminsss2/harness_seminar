# 티켓 생성 흐름

## 개요
[PRODUCT.md](../PRODUCT.md)의 핵심 사용자 흐름 중 실제 생성 과정(3~5단계)의 상세 스펙.

## 단계
1. 작품 유형 + 작품명 입력
2. 감상문 작성
3. AI 분석 (`/new-api` 워크플로, [AI_GENERATION.md](../AI_GENERATION.md))
   - 로딩 상태 표시, 중복 요청 방지
   - 실패 시 재시도 ([RELIABILITY.md](../RELIABILITY.md))
4. 분석 결과를 바탕으로 세로형 티켓 이미지 생성
   - 실패 시 분석 결과는 보존, 이미지 생성만 재시도 가능
5. 티켓 미리보기 + 이미지 저장

## 입력 검증
- 작품 유형: 필수 선택 (기본 5종 + 사용자 추가 유형, `src/stores/workTypeStore.ts`).
- 작품명: 필수, 공백만 입력 불가.
- 감상문: 최소 50자 (`REVIEW_MIN_LENGTH`, `src/features/ticket-create/constants.ts`), 실시간 글자수 카운터 표시(`TextArea` 컴포넌트). 최대 글자수 제한은 없음 — 필요해지면 이 문서와 `constants.ts`를 함께 갱신한다.

## 출력
- 앞면 아트: 내부적으로 360×560 JPEG(품질 0.85) data URL로 생성/저장 (mock 백엔드의 localStorage 용량 제약 때문 — [AI_GENERATION.md](../AI_GENERATION.md) 참고).
- 사용자가 "이미지 저장"을 누르면 항상 720×2280(앞면+뒷면, 40px 여백) PNG로 새로 렌더링해 다운로드한다 (`src/features/ticket-preview/exportTicketImage.ts`).
- "다시 생성"은 같은 분석 결과로 새 아트 변형(`variantSeed` 증가)만 다시 만든다 — 분석은 재요청하지 않는다.
- "보관함에 저장"을 눌러야 실제로 목록/상세에 남는다 — 미리보기 상태에서 페이지를 벗어나면 저장되지 않는다.
