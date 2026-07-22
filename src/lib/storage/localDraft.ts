import type { Ticket } from '../../types/ticket';
import type { TicketBackend } from '../backend/types';

// Non-logged-in users get their tickets kept here instead of the backend.
// On login, migrateGuestTicketsTo() moves them into the account and clears
// this storage (CLAUDE.md: "비로그인 상태에서는 로컬 저장소에 임시 저장하고,
// 로그인 시 동기화").
const GUEST_TICKETS_KEY = 'otg_guest_tickets';

export function readGuestTickets(): Ticket[] {
  try {
    const raw = localStorage.getItem(GUEST_TICKETS_KEY);
    return raw ? (JSON.parse(raw) as Ticket[]) : [];
  } catch {
    return [];
  }
}

export function writeGuestTickets(tickets: Ticket[]): void {
  localStorage.setItem(GUEST_TICKETS_KEY, JSON.stringify(tickets));
}

export function addGuestTicket(ticket: Ticket): void {
  const tickets = readGuestTickets();
  tickets.unshift(ticket);
  writeGuestTickets(tickets);
}

export function removeGuestTicket(id: string): void {
  writeGuestTickets(readGuestTickets().filter((t) => t.id !== id));
}

export function clearGuestTickets(): void {
  localStorage.removeItem(GUEST_TICKETS_KEY);
}

export async function migrateGuestTicketsTo(
  ownerId: string,
  backend: TicketBackend,
): Promise<number> {
  const guestTickets = readGuestTickets();
  if (guestTickets.length === 0) return 0;

  for (const ticket of guestTickets) {
    await backend.saveTicket(ownerId, { ...ticket, ownerId });
  }
  clearGuestTickets();
  return guestTickets.length;
}
