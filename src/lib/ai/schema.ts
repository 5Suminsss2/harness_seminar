import { z } from 'zod';

// Analysis result schema. AI output MUST validate against this before use —
// missing/malformed fields are a retry-or-error case, never silently
// defaulted (CLAUDE.md invariant: AI 분석 실패를 정상 상태로 처리하지 않는다).
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, '유효한 hex 색상 형식이 아닙니다');

export const analysisResultSchema = z.object({
  mood: z.string().trim().min(1).max(40),
  emotion: z.string().trim().min(1).max(40),
  colors: z.tuple([hexColor, hexColor, hexColor]),
  symbols: z.array(z.string().trim().min(1).max(20)).min(1).max(5),
  summary: z.string().trim().min(1).max(80),
});

export type AnalysisResultParsed = z.infer<typeof analysisResultSchema>;

export class AnalysisSchemaError extends Error {
  constructor(public readonly issues: z.ZodIssue[]) {
    super('AI 분석 결과가 예상한 스키마와 일치하지 않습니다.');
    this.name = 'AnalysisSchemaError';
  }
}

export function parseAnalysisResult(raw: unknown): AnalysisResultParsed {
  const result = analysisResultSchema.safeParse(raw);
  if (!result.success) {
    throw new AnalysisSchemaError(result.error.issues);
  }
  return result.data;
}
