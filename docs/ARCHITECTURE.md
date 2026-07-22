# 아키텍처

## 목적
앱의 폴더 구조와 데이터 흐름을 기록한다. 코드 배치를 바꿀 때 이 문서를 함께 갱신한다.

## 폴더 구조
(스캐폴딩 후 채움 — 아래는 계획된 구조)

```
src/
  pages/          # React Router 페이지
  features/
    <domain>/     # 도메인별 컴포넌트·로직 (예: ticket-create, ticket-archive)
  components/
    ui/           # 공용 컴포넌트
  stores/         # Zustand 스토어 (서버/UI 상태 분리)
  lib/
    supabase/     # Supabase 클라이언트, 쿼리
  types/          # 공용 타입
  styles/         # 디자인 토큰
supabase/
  functions/      # Edge Functions (OpenAI 호출 등 서버 전용 로직)
  migrations/     # DB 마이그레이션
```

## 데이터 흐름
1. 사용자가 작품 정보 + 감상문 입력 (클라이언트)
2. 클라이언트 → Supabase Edge Function 호출 (감상문 원문은 여기서만 서버로 전달)
3. Edge Function → OpenAI API 호출 → 분석 결과(분위기/감정/색상/상징) 반환
4. 분석 결과를 스키마로 검증 후 티켓 이미지 생성 단계로 전달
5. 결과를 Supabase에 저장 (소유자 = 인증된 사용자, 비회원은 TODO — [PRODUCT.md](PRODUCT.md) 참조)
6. 클라이언트는 서버 상태(생성 결과)를 별도 슬라이스로, 폼 입력 등 UI 상태를 별도 슬라이스로 관리 ([FRONTEND.md](FRONTEND.md))

## 결정 기록
중요 아키텍처 결정은 여기 한 줄로 요약하고, 상세 근거는 [decisions/](decisions/index.md)에 남긴다.
