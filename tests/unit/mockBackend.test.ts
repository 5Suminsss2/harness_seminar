import { beforeEach, describe, expect, it } from 'vitest';
import { mockBackend } from '../../src/lib/backend/mockBackend';
import { AuthError, OwnershipError } from '../../src/lib/backend/types';
import type { Ticket } from '../../src/types/ticket';

function sampleTicket(ownerId: string, id: string): Ticket {
  return {
    id,
    ownerId,
    workTypeId: 'movie',
    workTypeLabel: '영화',
    title: '테스트 티켓',
    reviewText: '테스트 감상문입니다.',
    analysis: {
      mood: '잔잔한',
      emotion: '그리움',
      colors: ['#111111', '#222222', '#333333'],
      symbols: ['달빛'],
      summary: '요약',
    },
    art: { variantSeed: 1, frontImageDataUrl: 'data:image/png;base64,AAA' },
    createdAt: new Date().toISOString(),
  };
}

describe('mockBackend', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('signs up a user and returns a session', async () => {
    const user = await mockBackend.signUp('a@example.com', 'password123', '테스터');
    expect(user.email).toBe('a@example.com');
    const session = await mockBackend.getSession();
    expect(session?.id).toBe(user.id);
  });

  it('rejects sign up with an already-registered email', async () => {
    await mockBackend.signUp('dup@example.com', 'password123');
    await expect(mockBackend.signUp('dup@example.com', 'password123')).rejects.toBeInstanceOf(
      AuthError,
    );
  });

  it('rejects sign in with the wrong password', async () => {
    await mockBackend.signUp('b@example.com', 'password123');
    await mockBackend.signOut();
    await expect(mockBackend.signIn('b@example.com', 'wrong')).rejects.toBeInstanceOf(AuthError);
  });

  it('lets an owner save and list their own tickets', async () => {
    const owner = await mockBackend.signUp('owner@example.com', 'password123');
    await mockBackend.saveTicket(owner.id, sampleTicket(owner.id, 'ticket-1'));
    const tickets = await mockBackend.listTickets(owner.id);
    expect(tickets).toHaveLength(1);
    expect(tickets[0].id).toBe('ticket-1');
  });

  it('rejects saving a ticket whose ownerId does not match the caller', async () => {
    const owner = await mockBackend.signUp('owner2@example.com', 'password123');
    const foreignTicket = sampleTicket('someone-else', 'ticket-2');
    await expect(mockBackend.saveTicket(owner.id, foreignTicket)).rejects.toBeInstanceOf(
      OwnershipError,
    );
  });

  it('rejects reading/deleting a ticket whose stored ownerId does not match (defense in depth)', async () => {
    const owner = await mockBackend.signUp('owner3@example.com', 'password123');
    // Simulates corrupted/tampered storage — a ticket physically present in
    // owner's bucket but internally tagged with a different ownerId.
    const tampered = sampleTicket('someone-else', 'ticket-3');
    localStorage.setItem(`otg_mock_tickets_${owner.id}`, JSON.stringify([tampered]));

    await expect(mockBackend.getTicket(owner.id, 'ticket-3')).rejects.toBeInstanceOf(
      OwnershipError,
    );
    await expect(mockBackend.deleteTicket(owner.id, 'ticket-3')).rejects.toBeInstanceOf(
      OwnershipError,
    );
  });

  it('deletes an account along with its tickets', async () => {
    const owner = await mockBackend.signUp('owner4@example.com', 'password123');
    await mockBackend.saveTicket(owner.id, sampleTicket(owner.id, 'ticket-4'));
    await mockBackend.deleteAccount(owner.id);

    expect(await mockBackend.getSession()).toBeNull();
    expect(localStorage.getItem(`otg_mock_tickets_${owner.id}`)).toBeNull();
  });
});
