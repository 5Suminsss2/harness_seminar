import { create } from 'zustand';
import { backend } from '../lib/backend';
import { migrateGuestTicketsTo } from '../lib/storage/localDraft';
import type { AuthUser } from '../types/ticket';

// Server-derived state (the current session) — never mix with UI-only state
// like form inputs (see docs/FRONTEND.md).
interface AuthState {
  user: AuthUser | null;
  status: 'idle' | 'loading' | 'ready';
  hydrate: () => Promise<void>;
  signIn: (email: string, password: string) => Promise<{ migratedCount: number }>;
  signUp: (email: string, password: string, name?: string) => Promise<{ migratedCount: number }>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  status: 'idle',

  hydrate: async () => {
    set({ status: 'loading' });
    try {
      const user = await backend.getSession();
      set({ user, status: 'ready' });
    } catch {
      set({ user: null, status: 'ready' });
    }
  },

  signIn: async (email, password) => {
    const user = await backend.signIn(email, password);
    const migratedCount = await migrateGuestTicketsTo(user.id, backend);
    set({ user });
    return { migratedCount };
  },

  signUp: async (email, password, name) => {
    const user = await backend.signUp(email, password, name);
    const migratedCount = await migrateGuestTicketsTo(user.id, backend);
    set({ user });
    return { migratedCount };
  },

  signOut: async () => {
    await backend.signOut();
    set({ user: null });
  },

  deleteAccount: async () => {
    const { user } = get();
    if (!user) return;
    await backend.deleteAccount(user.id);
    set({ user: null });
  },
}));
