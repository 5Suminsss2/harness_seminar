import type { AuthUser, Ticket } from '../../types/ticket';
import { AuthError, OwnershipError, type TicketBackend } from './types';

// Demo-only persistence layer standing in for Supabase Auth + Postgres +
// RLS. Storing a plaintext password field is acceptable ONLY because this
// mock never leaves the browser and is not wired to any real account —
// a production backend must never do this (see docs/SECURITY.md).
const USERS_KEY = 'otg_mock_users';
const SESSION_KEY = 'otg_mock_session';
const ticketsKey = (ownerId: string) => `otg_mock_tickets_${ownerId}`;

interface StoredUser extends AuthUser {
  password: string;
}

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    if (err instanceof DOMException && err.name === 'QuotaExceededError') {
      throw new AuthError(
        '저장 공간이 가득 찼습니다. 오래된 티켓을 몇 개 삭제한 뒤 다시 시도해 주세요.',
      );
    }
    throw err;
  }
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function readUsers(): Record<string, StoredUser> {
  return readJSON(USERS_KEY, {});
}

function toPublicUser(user: StoredUser): AuthUser {
  const { password: _password, ...publicUser } = user;
  return publicUser;
}

export const mockBackend: TicketBackend = {
  async getSession(): Promise<AuthUser | null> {
    const session = readJSON<{ userId: string } | null>(SESSION_KEY, null);
    if (!session) return null;
    const users = readUsers();
    const user = Object.values(users).find((u) => u.id === session.userId);
    return user ? toPublicUser(user) : null;
  },

  async signUp(email: string, password: string, name?: string): Promise<AuthUser> {
    await delay(400);
    const users = readUsers();
    if (users[email]) {
      throw new AuthError('이미 가입된 이메일입니다.');
    }
    const user: StoredUser = {
      id: `user_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`,
      email,
      name,
      password,
    };
    users[email] = user;
    writeJSON(USERS_KEY, users);
    writeJSON(SESSION_KEY, { userId: user.id });
    return toPublicUser(user);
  },

  async signIn(email: string, password: string): Promise<AuthUser> {
    await delay(400);
    const users = readUsers();
    const user = users[email];
    if (!user || user.password !== password) {
      throw new AuthError('이메일 또는 비밀번호가 올바르지 않습니다.');
    }
    writeJSON(SESSION_KEY, { userId: user.id });
    return toPublicUser(user);
  },

  async signOut(): Promise<void> {
    await delay(150);
    localStorage.removeItem(SESSION_KEY);
  },

  async deleteAccount(ownerId: string): Promise<void> {
    await delay(300);
    const users = readUsers();
    const email = Object.keys(users).find((key) => users[key].id === ownerId);
    if (email) delete users[email];
    writeJSON(USERS_KEY, users);
    localStorage.removeItem(ticketsKey(ownerId));
    localStorage.removeItem(SESSION_KEY);
  },

  async listTickets(ownerId: string): Promise<Ticket[]> {
    await delay(250);
    return readJSON<Ticket[]>(ticketsKey(ownerId), []);
  },

  async getTicket(ownerId: string, id: string): Promise<Ticket | null> {
    await delay(150);
    const tickets = readJSON<Ticket[]>(ticketsKey(ownerId), []);
    const ticket = tickets.find((t) => t.id === id) ?? null;
    if (ticket && ticket.ownerId !== ownerId) throw new OwnershipError();
    return ticket;
  },

  async saveTicket(ownerId: string, ticket: Ticket): Promise<Ticket> {
    await delay(300);
    if (ticket.ownerId !== ownerId) throw new OwnershipError();
    const tickets = readJSON<Ticket[]>(ticketsKey(ownerId), []);
    const index = tickets.findIndex((t) => t.id === ticket.id);
    if (index >= 0) tickets[index] = ticket;
    else tickets.unshift(ticket);
    writeJSON(ticketsKey(ownerId), tickets);
    return ticket;
  },

  async deleteTicket(ownerId: string, id: string): Promise<void> {
    await delay(200);
    const tickets = readJSON<Ticket[]>(ticketsKey(ownerId), []);
    const target = tickets.find((t) => t.id === id);
    if (target && target.ownerId !== ownerId) throw new OwnershipError();
    writeJSON(
      ticketsKey(ownerId),
      tickets.filter((t) => t.id !== id),
    );
  },
};
