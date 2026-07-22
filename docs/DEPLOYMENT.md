# 배포

## 호스팅
> TODO: 프론트엔드 호스팅 플랫폼(Vercel/Netlify 등)이 아직 정해지지 않았다.

## 배포 전 체크리스트 (`/deploy` 참조)
- [ ] `npm run typecheck && npm run lint && npm test && npm run build` 통과
- [ ] 빌드 산출물(`dist/`)에 `sk-`, `service_role` 등 민감 문자열이 없는지 확인
- [ ] 호스팅 환경 변수(`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) 설정 확인
- [ ] Supabase Edge Function 환경 변수(`OPENAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) 설정 확인 — 클라이언트 환경 변수와 분리
- [ ] Edge Function 변경 사항이 있으면 `supabase functions deploy` 실행
- [ ] DB 마이그레이션이 있으면 적용 확인

## 배포 이력
| 날짜 | 버전/커밋 | 요약 |
|---|---|---|
| (작성 예정) | | |
