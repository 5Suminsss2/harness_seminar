# 생성 내역 저장 및 조회

## 개요
사용자별로 생성한 티켓 내역을 저장하고 조회하는 기능의 스펙.

## 요구사항
- 회원은 자신이 생성한 티켓 내역을 조회할 수 있다.
- 감상문·생성 기록 접근 시 소유권을 검증한다 (CLAUDE.md 불변식 5, RLS — [DATABASE.md](../DATABASE.md)).

## 비회원
비회원도 저장/조회 가능하다 — `localStorage`(`otg_guest_tickets`)에 저장되고 로그인 시 계정으로 자동 이전된다. 자세한 내용: [PRODUCT.md](../PRODUCT.md)의 회원/비회원 범위 표.

## 목록/상세
- 필터: 작품 유형(전체 + 유형별), `src/features/archive/ArchiveFilters.tsx`.
- 정렬: 최신순/오래된순/제목순(가나다), `src/stores/archiveUiStore.ts`.
- 상세: 티켓 이미지(앞/뒤), 작품 정보, 감상문 원문, 분석 결과, 생성일 — `src/features/ticket-detail/TicketDetailView.tsx`.
