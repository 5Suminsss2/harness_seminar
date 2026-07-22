import type { AuthUser, Ticket } from '../../types/ticket';

// Mirrors the shape a real Supabase-backed adapter would have, so swapping
// the mock for `@supabase/supabase-js` calls behind an Edge Function later
// only touches this one module (see docs/DATABASE.md). Every read/write
// takes ownerId explicitly and the implementation must reject access to
// another owner's rows — this is how the mock exercises the same "소유권
// 검증" contract that Supabase RLS enforces in production.
export interface TicketBackend {
  getSession(): Promise<AuthUser | null>;
  signUp(email: string, password: string, name?: string): Promise<AuthUser>;
  signIn(email: string, password: string): Promise<AuthUser>;
  signOut(): Promise<void>;
  deleteAccount(ownerId: string): Promise<void>;

  listTickets(ownerId: string): Promise<Ticket[]>;
  getTicket(ownerId: string, id: string): Promise<Ticket | null>;
  saveTicket(ownerId: string, ticket: Ticket): Promise<Ticket>;
  deleteTicket(ownerId: string, id: string): Promise<void>;
}

export class OwnershipError extends Error {
  constructor() {
    super('본인 소유의 티켓만 조회·수정·삭제할 수 있습니다.');
    this.name = 'OwnershipError';
  }
}

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}
