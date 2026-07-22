import { create } from 'zustand';
import { backend } from '../lib/backend';
import { addGuestTicket, readGuestTickets, removeGuestTicket } from '../lib/storage/localDraft';
import type { Ticket } from '../types/ticket';

// Server-side cache of saved tickets (backend for logged-in users, guest
// localStorage otherwise). Creation-flow form state lives separately in
// ticketDraftStore — this store only ever holds *saved* tickets.
interface TicketDataState {
  tickets: Ticket[];
  status: 'idle' | 'loading' | 'ready' | 'error';
  fetchTickets: (ownerId: string | null) => Promise<void>;
  addTicket: (ownerId: string | null, ticket: Ticket) => Promise<void>;
  removeTicket: (ownerId: string | null, id: string) => Promise<void>;
  getTicket: (id: string) => Ticket | undefined;
}

export const useTicketDataStore = create<TicketDataState>((set, get) => ({
  tickets: [],
  status: 'idle',

  fetchTickets: async (ownerId) => {
    set({ status: 'loading' });
    try {
      const tickets = ownerId ? await backend.listTickets(ownerId) : readGuestTickets();
      set({ tickets, status: 'ready' });
    } catch {
      set({ status: 'error' });
    }
  },

  addTicket: async (ownerId, ticket) => {
    if (ownerId) {
      await backend.saveTicket(ownerId, ticket);
    } else {
      addGuestTicket(ticket);
    }
    set((state) => ({ tickets: [ticket, ...state.tickets] }));
  },

  removeTicket: async (ownerId, id) => {
    if (ownerId) {
      await backend.deleteTicket(ownerId, id);
    } else {
      removeGuestTicket(id);
    }
    set((state) => ({ tickets: state.tickets.filter((t) => t.id !== id) }));
  },

  getTicket: (id) => get().tickets.find((t) => t.id === id),
}));
