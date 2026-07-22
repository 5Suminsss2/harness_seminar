import { aiAdapter } from '../ai';
import type { Ticket } from '../../types/ticket';
import { readGuestTickets, writeGuestTickets } from '../storage/localDraft';

const SEED_FLAG_KEY = 'otg_seeded_v1';

const SEED_SOURCE = [
  {
    workTypeId: 'movie',
    workTypeLabel: '영화',
    title: '해변의 밤',
    reviewText:
      '엔딩 크레딧이 올라갈 때까지 자리에서 일어날 수 없었다. 파도 소리가 아직도 귓가에 맴돈다.',
  },
  {
    workTypeId: 'musical',
    workTypeLabel: '뮤지컬',
    title: '나비의 계절',
    reviewText: '마지막 넘버가 끝나자 눈물이 났다. 무대 위 조명이 마치 봄날 같았다.',
  },
  {
    workTypeId: 'drama',
    workTypeLabel: '드라마',
    title: '그 겨울의 우리',
    reviewText: '차가운 겨울 배경과 대비되는 따뜻한 대사들이 오래 남는 작품이었다.',
  },
];

async function buildSeedTicket(
  source: (typeof SEED_SOURCE)[number],
  index: number,
): Promise<Ticket | null> {
  try {
    const analysis = await aiAdapter.analyzeReview({
      workTypeLabel: source.workTypeLabel,
      title: source.title,
      reviewText: source.reviewText,
    });
    const art = await aiAdapter.generateTicketArt({ analysis, variantSeed: index + 1 });
    return {
      id: `seed_${index}`,
      ownerId: null,
      workTypeId: source.workTypeId,
      workTypeLabel: source.workTypeLabel,
      title: source.title,
      reviewText: source.reviewText,
      analysis,
      art: { variantSeed: index + 1, frontImageDataUrl: art },
      createdAt: new Date(Date.now() - (SEED_SOURCE.length - index) * 86_400_000).toISOString(),
    };
  } catch {
    return null; // best-effort — skip this example rather than blocking startup
  }
}

// First-run only: gives Home/보관함 something to show before the user has
// made anything (CLAUDE.md: "첫 실행 시 예시 티켓 데이터 자동 시드").
export async function seedExampleTicketsIfNeeded(): Promise<void> {
  if (typeof window === 'undefined') return;
  if (localStorage.getItem(SEED_FLAG_KEY)) return;
  if (readGuestTickets().length > 0) {
    localStorage.setItem(SEED_FLAG_KEY, '1');
    return;
  }

  const results = await Promise.all(SEED_SOURCE.map(buildSeedTicket));
  const seeded = results.filter((ticket): ticket is Ticket => ticket !== null);

  if (seeded.length) writeGuestTickets(seeded);
  localStorage.setItem(SEED_FLAG_KEY, '1');
}
