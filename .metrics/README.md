# 하네스 효과 측정 시스템

`CLAUDE.md`/Skills/Hooks/docs 하네스를 적용한 개발(harness)과 적용하지 않은 개발(control)을 정량 비교하기 위한 측정 시스템. 서비스 코드와 완전히 분리되어 있으며, 앱 코드는 이 폴더를 import하지 않으므로 프로덕션 빌드에 포함되지 않는다.

## 빠른 시작

```bash
npm run metrics:start -- --mode=control --run=1   # 실험 시작
# ... 개발 진행 ...
npm run metrics:end                                 # 실험 종료, run 리포트 생성
npm run metrics:report                               # control/harness 비교 리포트 생성
```

한 번에 하나의 실행만 진행할 수 있다 (`metrics:start`는 이미 진행 중인 실행이 있으면 거부한다). 같은 `--mode`+`--run` 조합은 리포트가 이미 있으면 재사용할 수 없다 — 원본 데이터를 덮어쓰지 않기 위해서다.

## control ↔ harness 모드 전환

control 조건은 "CLAUDE.md/Skills/Hooks/docs 없이" 개발해야 하지만, 이 `.metrics/` 관찰용 hook만은 그대로 유지해야 한다(공정성 불변식 — control에도 동일한 외부 측정 스크립트를 쓴다). `toggle-mode.mjs`가 이 전환을 안전하게(삭제 없이, 이동만) 처리한다.

```bash
npm run metrics:mode -- control    # CLAUDE.md, docs/, .claude/skills/, 서비스 Hooks 3종을 .metrics/.harness-backup/로 이동하고
                                     # .claude/settings.json을 측정용 hook만 남긴 축소판으로 교체
npm run metrics:mode -- harness    # 원래대로 정확히 복원 (해시 단위로 복원 검증됨)
npm run metrics:mode -- status     # 현재 모드 확인
```

- 진행 중인 측정 run이 있으면(`current-run.json`이 armed 상태) 전환을 거부한다 — 먼저 `metrics:end`로 종료할 것.
- `.metrics/.harness-backup/`이 이미 남아 있으면 `control` 전환을 거부한다(복원 안 된 이전 백업을 덮어쓰지 않기 위해). 이 폴더는 `.gitignore`에 있다.
- 이 스위치가 다루는 대상은 `CLAUDE.md`, `docs/`, `.claude/skills/`, `.claude/hooks/{guard-secrets,commit-guard,format-on-write}.js`, `.claude/settings.json` 뿐이다. `src/`, `package.json`, `.env` 등 실제 서비스 코드는 절대 건드리지 않는다.

## 동작 방식

1. `metrics:start`가 `.metrics/current-run.json`에 실행 정보를 쓴다 (이 파일이 있어야 "armed" 상태).
2. `.claude/settings.json`의 hooks가 SessionStart/UserPromptSubmit/PreToolUse/PostToolUse/PostToolUseFailure/Stop 시점마다 `record-event.mjs`를 호출한다. 이 스크립트는 armed 상태일 때만 `.metrics/events.jsonl`에 한 줄씩 append한다. **hooks는 절대 차단하지 않는다** — 실패해도 조용히 무시하고 종료한다 (기존 보안 hook인 `guard-secrets.js`/`commit-guard.js`는 이전처럼 그대로 차단 방식을 유지한다. 이 시스템은 새 hook 항목을 추가했을 뿐, 기존 hook을 바꾸지 않았다).
3. `metrics:end`가 `events.jsonl`에서 해당 run의 이벤트만 걸러 집계하고, typecheck/lint/test/build를 최종 1회 더 실행해 통과 여부를 스냅샷하고, (있다면) 세션 transcript를 분석해 `.metrics/reports/runs/<mode>-run<N>-<timestamp>.json`을 만든다.
4. `metrics:report`가 `reports/runs/*.json`을 모두 읽어 (수정하지 않음) `reports/comparison.json`/`comparison.md`를 생성한다.

## 자동으로 채워지지 않는 값 — 반드시 수동 검토 필요

다음은 hook만으로는 정확히 판단할 수 없어, run 리포트 생성 시 placeholder로 남는다. `npm run metrics:end` 실행 후 사람이 직접 `.metrics/reports/runs/<파일>.json`을 열어 채워야 신뢰할 수 있는 값이 된다.

| 필드 | 왜 자동화하지 않았나 |
|---|---|
| `requirements.items[].status` | "완료"는 자기평가가 아니라 테스트/typecheck·lint·build/실제 브라우저 확인/스크린샷/사람 체크리스트로 판단해야 한다 (`requirements.json`, `rubric.json`). 판단 못하면 `unverified`로 둔다 — 절대 임의로 `completed`로 바꾸지 않는다. |
| `quality.*` | 기능 오류·보안 위반·불변식 위반·중복 코드·하드코딩 색상·비밀키 노출은 코드 리뷰/브라우저 확인/`grep`이 필요하다. `rubric.json`에 기준과 확인 명령이 있다. 검토 전에는 `reviewed:false`로 남아 있고, `metrics:report`가 이를 경고로 표시한다. |
| `toolUsage.reworkCount`, `toolUsage.errorFixTimeSeconds` | "되돌리거나 다시 작성"은 도구 호출 로그만으로는 신뢰성 있게 판별하기 어렵다. transcript/diff를 사람이 훑어보고 채운다. |
| `tokens.*` | Claude Code가 hook에 토큰/비용 정보를 제공하지 않는다. 임의로 추정하지 않고 `null`로 둔다. 세션 비용을 따로 확인할 수 있다면 수동으로 채워도 된다. |
| `claudeQuestions`, `userInterventions` | `analyze-transcript.mjs`가 `AskUserQuestion` 도구 호출과 키워드 휴리스틱으로 1차 분류하지만 완전히 정확하지 않다. 각 run 리포트의 `manualReview.candidates`(줄 번호 + 분류만 기록, 원문 없음)를 보고 사람이 보정한다. |

## 민감 정보 처리

- 프롬프트 원문, 감상문, API 키, 환경변수 값, 파일 전체 내용은 어떤 이벤트에도 기록하지 않는다.
- 파일 경로/커맨드 문자열은 `lib.mjs`의 `redact()`를 거쳐 `sk-...`, JWT, `key=값` 형태의 긴 리터럴을 `[REDACTED]`로 치환하고 200자로 자른 뒤 기록한다.
- transcript 분석 결과는 줄 번호와 분류 이름만 남기고, 매칭된 사용자 문장은 절대 복사하지 않는다.

## 측정 지표 판정 기준 (요약)

- **실행 성공(firstRunSuccessSeconds)**: `npm run dev`/`npm start`/`vite`/`next dev` 계열 Bash 명령이 성공적으로 완료된 첫 시점. 백그라운드 실행 방식에 따라 정확히 안 잡힐 수 있다 — 필요하면 run 리포트를 수동 보정하라.
- **typecheck/lint/test/build attempts/failures**: 세션 중 Claude가 실행한 `npm run <check>` 계열 Bash 명령을 이벤트에서 분류해 집계한다 (`lib.mjs`의 `classifyCommand`).
- **typecheck/lint/test/build Passed (verification.\*Passed)**: 세션 중 시도 여부와 무관하게, `metrics:end` 시점에 `run-checks.mjs`로 실제로 다시 실행한 최종 스냅샷이다. 해당 스크립트가 아직 `package.json`에 없으면(`control` 조건 초반 등) `null`이다.
- **개선율**: 시간형 지표는 `(control평균 - harness평균) / control평균 × 100`, 비율형 지표는 `(harness평균 - control평균) / control평균 × 100`. `npm run metrics:report`가 계산한다. 표본이 조건별 3회 미만이면 "참고용 결과"로 표시하고 통계적 결론을 내리지 않는다.

## 실험 공정성 체크리스트

`.metrics/experiment.json`의 `fairnessInvariants`를 실행 전에 반드시 확인한다. 특히:
- control/harness 동일 모델·설정, 동일 초기 커밋, 동일 `requirements.json`.
- 실행 순서는 번갈아 진행하거나 무작위로 정하고 `experiment.json`의 `runLog`에 기록한다.
- 원본 데이터(`events.jsonl`, `reports/runs/*.json`)는 리포트 생성 후에도 절대 수정·삭제하지 않는다. 잘못된 실행은 삭제하지 말고 `manualReview.notes`에 무효 사유를 적고 `generate-report.mjs` 집계에서 제외하고 싶다면 별도로 표시해 둔다(파일을 지우지 않는다).

## Vite 스캐폴딩 시 통합 체크리스트

이 harness는 실제 Vite 앱이 아직 스캐폴딩되기 전에 만들어졌다. `npm create vite@latest`를 실행할 때:

1. 루트 `package.json`을 덮어쓰지 말고, 생성된 `package.json`의 `scripts`에 `metrics:*` 6개 항목을 병합한다.
2. `tsconfig.json`의 `exclude`에 `.metrics`를 추가한다 (Node 전용 스크립트라 앱 typecheck 대상이 아니다).
3. lint 설정의 ignore 패턴에 `.metrics`를 추가한다.
4. `vite.config.ts`는 별도 설정이 필요 없다 — `.metrics/`는 `src/` import 그래프 밖에 있어 빌드에 자연히 포함되지 않는다.

## 파일 구조

```
.metrics/
├── README.md            이 문서
├── experiment.json       실험 메타데이터, 공정성 불변식
├── requirements.json      control/harness 공통 요구사항 체크리스트
├── rubric.json            quality 지표 수동 채점 기준
├── current-run.json       현재 armed 상태인 실행 (없으면 {})
├── events.jsonl           hooks가 append하는 원본 이벤트 로그 (수정 금지)
├── reports/
│   ├── runs/               run별 최종 리포트 (수정 금지)
│   └── comparison.{json,md}  metrics:report 산출물
└── scripts/
    ├── lib.mjs              공용 유틸 (redact, 통계, 이벤트 IO)
    ├── record-event.mjs     모든 hook 이벤트의 단일 진입점
    ├── start-run.mjs
    ├── end-run.mjs
    ├── run-checks.mjs
    ├── analyze-transcript.mjs
    ├── generate-report.mjs
    └── toggle-mode.mjs         control ↔ harness 전환 (harness 파일을 .harness-backup/으로 이동·복원)
```





==사용방법----------------------------------------------------------------------------------------------------------------------------------------------------------
사용 흐름

0. 실험 준비 (한 번만)

1. .metrics/requirements.json의 req-1~3을 실제 요구사항으로 채우기 — 실험 시작 후엔 수정 금지 (control/harness 동일 요구사항이어야 공정함).
2. .metrics/experiment.json의 model TODO 채우기 (control/harness 모두 같은 모델 써야 함).
3. 지금 상태(하네스 완성본)를 원하면 커밋해서 시작점 확정.

1. harness 조건 실행 (지금 이 폴더에서 바로 가능)

npm run metrics:start -- --mode=harness --run=1
→ 평소처럼 저한테 요구사항 구현을 시키면 됩니다 (/new-feature, /new-api 등 Skill 쓰면서). 끝나면:
npm run metrics:end
→ .metrics/reports/runs/harness-run1-....json 생성.

2. control 조건 실행 — ⚠️ 지금은 수동 준비가 필요합니다

control은 "CLAUDE.md/Skills/Hooks/docs 없이" 개발하는 조건인데, .metrics/의 관찰용 hook만은 그대로 유지해야 합니다(공정성 불변식: "측정 코드가 없는 control 조건에서도 동일한 외부 측정 스크립트를 사용한다"). 이걸 자동으로 켜고 끄는 스위치는 아직 안 만들었습니다. 지금은 이렇게 하시면 됩니다.

1. 별도 브랜치나 git worktree를 시작점 커밋에서 하나 더 만든다.
2. 그 워크트리에서 CLAUDE.md, docs/, .claude/skills/, .claude/hooks/guard-secrets.js·commit-guard.js·format-on-write.js를 제거(또는 이동)하고, .claude/settings.json은 .metrics/scripts/record-event.mjs를 호출하는 hook
항목들만 남긴 축소판으로 바꾼다. .metrics/ 폴더 자체는 그대로 둔다.
3. 그 워크트리에서 동일하게:
npm run metrics:start -- --mode=control --run=1
# 작업
npm run metrics:end

3. 반복

조건별 최소 3회, 순서는 번갈아가며 (harness→control→harness→control...) 진행하고 .metrics/exper짜를 적어두세요.

4. 각 run 종료 후 — 수동 채우기 (필수)

npm run metrics:end 직후 자동으로 채워지지 않는 값이 남아 있습니다. .metrics/reports/runs/<파일
- requirements.items[].status → 테스트/typecheck·lint·build/브라우저 확인/스크린샷 근거로 completed/incomplete/unverified 판정 (자기평가만으로 completed 처리 금지)
- quality.* 값 채우고 reviewed: true (rubric.json의 grep 명령 기준)
- manualReview.candidates를 보고 claudeQuestions/userInterventions를 보정

5. 전부 끝나면

npm run metrics:report
→ .metrics/reports/comparison.md를 읽으세요. 조건별 3회 미만이면 자동으로 "참고용 결과"라고 붙습니다.

지키면 좋은 것

- 세션당 metrics:start~`metrics:end` 사이에 다른 실험을 섞지 않기 (한 번에 하나의 run만).
- events.jsonl이나 reports/runs/*.json을 손으로 고치거나 지우지 않기 — quality/requirements를 "채우는" 건 허용되지만 원본 이벤트 자체는 건드리지 않습니다.
- hook을 새로 고친 직후라 아직 감지가 안 되면 /hooks 한 번 열거나 세션 재시작.

2번의 control-모드 파일 스위치가 번거로우면, 원하시면 .metrics/scripts/에 "control용으로 필요한 파일만 남기고 축소판 settings.json을 만들어주는" 헬퍼 스크립트를 하나 더 만들어드릴 수 있습니다 — 만들어드릴까요?
=> .metrics/README.md에 사용법과 동작 범위를 추가해뒀습니다. 이제 지난번 답변의 2번 단계(control 실행)에서 "워크트리로 수동 분리"라고 했던 부분은 npm run metrics:mode -- control로 대체하시면 됩니다.