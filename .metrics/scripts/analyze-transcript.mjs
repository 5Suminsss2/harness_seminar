#!/usr/bin/env node
// Best-effort classification of a Claude Code session transcript into
// claudeQuestions / userInterventions counts. Never emits raw quoted text —
// only line numbers, categories, and the (generic, non-user-authored) regex
// that matched. Automatic classification is not reliable; every match is
// also appended to `candidates` for a human to confirm in manualReview.

import fs from 'node:fs';

const QUESTION_KEYWORDS = {
  clarification: [/요구사항/, /확인해/, /맞을까요/, /맞습니까/, /의미(가|인가요)/, /무엇을 의미/],
  decision: [/어떤.*(방식|방법|선택)/, /선호하/, /중\s*(하나|어느)/, /옵션/, /채택/],
  permission: [/실행해도/, /진행해도/, /승인/, /권한/, /삭제해도/, /커밋해도/, /push해도/, /배포해도/],
  blocker: [/알려주셔야/, /필요합니다\.?\s*$/, /정해주세요/, /값을 입력/],
};

const CORRECTION_KEYWORDS = [/아니(요|에요)?[,.]/, /다시\s*(해|작성|설명)/, /그게 아니라/, /잘못/, /수정해/, /다른 방법으로/];
const ERROR_REPORT_KEYWORDS = [/오류/, /에러/, /버그/, /작동하지 않/, /안\s?돼/, /깨졌/];

function isQuestionText(text) {
  const t = text.trim();
  return /[?？]\s*$/.test(t) || /(습니까|까요|나요|하시겠어요)\s*[?？]?\s*$/.test(t);
}

function classifyQuestion(text) {
  for (const [type, patterns] of Object.entries(QUESTION_KEYWORDS)) {
    if (patterns.some((p) => p.test(text))) return type;
  }
  return 'optional';
}

function extractText(block) {
  if (!block) return '';
  if (typeof block === 'string') return block;
  if (block.type === 'text') return block.text || '';
  return '';
}

export function analyzeTranscript(transcriptPath) {
  const claudeQuestions = { total: 0, clarification: 0, decision: 0, permission: 0, blocker: 0, optional: 0 };
  const userInterventions = { total: 0, corrections: 0, repeatedInstructions: 0, userReportedErrors: 0, manualCodeChanges: 0, environmentInterruptions: 0 };
  const candidates = [];
  let parseWarnings = 0;
  let lineNo = 0;

  const raw = fs.readFileSync(transcriptPath, 'utf8');
  const lines = raw.split('\n').filter(Boolean);

  for (const line of lines) {
    lineNo++;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch {
      parseWarnings++;
      continue;
    }

    const message = entry.message || entry;
    const role = message.role || entry.role;
    const content = Array.isArray(message.content) ? message.content : [];

    if (role === 'assistant') {
      for (const block of content) {
        if (block && block.type === 'tool_use' && block.name === 'AskUserQuestion') {
          const qTexts = (block.input?.questions || []).map((q) => q.question || '').join(' ');
          const type = classifyQuestion(qTexts);
          claudeQuestions.total++;
          claudeQuestions[type] = (claudeQuestions[type] || 0) + 1;
          candidates.push({ line: lineNo, kind: 'claude_question', classifiedAs: type, source: 'AskUserQuestion' });
        }
      }
      const text = content.map(extractText).join(' ');
      if (text && isQuestionText(text)) {
        candidates.push({ line: lineNo, kind: 'possible_prose_question', classifiedAs: classifyQuestion(text) });
      }
    }

    if (role === 'user') {
      const text = content.map(extractText).join(' ');
      if (text) {
        if (CORRECTION_KEYWORDS.some((p) => p.test(text))) {
          userInterventions.corrections++;
          candidates.push({ line: lineNo, kind: 'possible_correction' });
        }
        if (ERROR_REPORT_KEYWORDS.some((p) => p.test(text))) {
          userInterventions.userReportedErrors++;
          candidates.push({ line: lineNo, kind: 'possible_error_report' });
        }
      }
    }
  }

  userInterventions.total =
    userInterventions.corrections +
    userInterventions.repeatedInstructions +
    userInterventions.userReportedErrors +
    userInterventions.manualCodeChanges +
    userInterventions.environmentInterruptions;

  return { claudeQuestions, userInterventions, candidates, parseWarnings, linesParsed: lineNo };
}

const isMain = process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('analyze-transcript.mjs');
if (isMain) {
  const arg = process.argv.find((a) => a.startsWith('--transcript='));
  const transcriptPath = arg ? arg.slice('--transcript='.length) : null;
  if (!transcriptPath || !fs.existsSync(transcriptPath)) {
    console.error('[analyze-transcript] --transcript=<path>가 필요합니다.');
    process.exit(1);
  }
  console.log(JSON.stringify(analyzeTranscript(transcriptPath), null, 2));
}
