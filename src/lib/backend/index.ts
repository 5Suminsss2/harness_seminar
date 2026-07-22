import { mockBackend } from './mockBackend';
import type { TicketBackend } from './types';

// Single swap point: a production build must replace this with a Supabase
// client adapter (see docs/DATABASE.md). Nothing outside this module should
// import mockBackend directly.
export const backend: TicketBackend = mockBackend;

export * from './types';
