import { mockAiAdapter } from './mockAdapter';
import type { AiAdapter } from './types';

// Single swap point: a production build must replace this with an adapter
// that calls a server / Supabase Edge Function endpoint instead of running
// the mock in the browser (see docs/AI_GENERATION.md — "실제 연동 필요").
export const aiAdapter: AiAdapter = mockAiAdapter;

export * from './types';
export * from './schema';
