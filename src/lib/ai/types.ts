import type { AnalysisResultParsed } from './schema';

export interface AnalyzeReviewInput {
  workTypeLabel: string;
  title: string;
  reviewText: string;
}

export interface GenerateArtInput {
  analysis: AnalysisResultParsed;
  variantSeed: number;
}

// Single integration point for AI calls. The mock implementation runs
// entirely client-side for demo/testing; a production AiAdapter MUST call
// through a server/Edge Function instead (see docs/AI_GENERATION.md) so the
// OpenAI key never reaches the browser.
export interface AiAdapter {
  analyzeReview(input: AnalyzeReviewInput): Promise<AnalysisResultParsed>;
  generateTicketArt(input: GenerateArtInput): Promise<string>;
}

export class AiRequestError extends Error {
  constructor(
    message: string,
    public readonly retryable: boolean,
  ) {
    super(message);
    this.name = 'AiRequestError';
  }
}
