import { AiRequestError } from './types';
import type { AiAdapter, AnalyzeReviewInput, GenerateArtInput } from './types';
import { parseAnalysisResult } from './schema';
import type { AnalysisResultParsed } from './schema';

// Typing this substring anywhere in the review text deterministically
// simulates an AI failure, so the retry/error UI can be exercised without
// relying on real network flakiness. Documented in docs/AI_GENERATION.md.
export const FORCE_FAILURE_TRIGGER = '강제실패';

const MOODS = ['잔잔한', '몽환적인', '벅차오르는', '서늘한', '따뜻한', '아련한', '강렬한', '차분한'];
const EMOTIONS = ['그리움', '설렘', '먹먹함', '통쾌함', '위로', '경외감', '쓸쓸함', '벅참'];
const SYMBOL_BANK = [
  '달빛',
  '파도',
  '불꽃',
  '그림자',
  '빗방울',
  '창문',
  '꽃잎',
  '바람',
  '별',
  '안개',
  '계단',
  '커튼',
];
const PALETTES: [string, string, string][] = [
  ['#1f2937', '#b45309', '#f3e8d9'],
  ['#1a2e35', '#3f6b5c', '#c9d8b6'],
  ['#2a1a2e', '#7a4b8a', '#e8c9e0'],
  ['#1a1f2e', '#3b5488', '#c7d3e8'],
  ['#2e1a1a', '#8a4b4b', '#e8c9c9'],
  ['#20241a', '#5a6b3f', '#d6dfc0'],
];

function hashString(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) >>> 0;
  }
  return h;
}

function pick<T>(arr: T[], seed: number, offset = 0): T {
  return arr[(seed + offset) % arr.length];
}

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const mockAiAdapter: AiAdapter = {
  async analyzeReview(input: AnalyzeReviewInput): Promise<AnalysisResultParsed> {
    await delay(700 + Math.random() * 500);

    if (input.reviewText.includes(FORCE_FAILURE_TRIGGER)) {
      throw new AiRequestError('AI 분석 요청이 실패했습니다. 잠시 후 다시 시도해 주세요.', true);
    }

    const seed = hashString(input.reviewText + input.title);
    const symbolCount = 2 + (seed % 3);
    const symbols: string[] = [];
    for (let i = 0; i < symbolCount; i++) {
      const symbol = pick(SYMBOL_BANK, seed, i * 3);
      if (!symbols.includes(symbol)) symbols.push(symbol);
    }

    const emotion = pick(EMOTIONS, seed, 5);
    const raw = {
      mood: pick(MOODS, seed),
      emotion,
      colors: pick(PALETTES, seed, 7),
      symbols,
      summary: `${input.title}, ${emotion}이 남는 ${input.workTypeLabel}`,
    };

    return parseAnalysisResult(raw);
  },

  async generateTicketArt(input: GenerateArtInput): Promise<string> {
    await delay(900 + Math.random() * 600);
    return drawAbstractArt(input.analysis, input.variantSeed);
  },
};

// Pure abstract art only — no text, no logos, no reproduced posters (CLAUDE.md
// AI generation invariants). Text is rendered separately as HTML/CSS by the UI.
//
// Kept small and encoded as JPEG (not PNG) purely so many tickets fit inside
// localStorage's ~5-10MB quota in this mock backend — a real backend would
// store the file in Supabase Storage instead of inlining it as a data URL
// (see docs/DATABASE.md). The user-facing "PNG로 저장" export still produces
// a genuine PNG (see exportTicketImage.ts) regardless of this internal format.
function drawAbstractArt(analysis: AnalysisResultParsed, variantSeed: number): string {
  const width = 360;
  const height = 560;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new AiRequestError('이미지를 생성할 수 없습니다.', true);

  const [c1, c2, c3] = analysis.colors;

  const gradient = ctx.createLinearGradient(0, 0, width, height);
  gradient.addColorStop(0, c1);
  gradient.addColorStop(0.55, c2);
  gradient.addColorStop(1, c3);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);

  const shapeCount = 5 + (variantSeed % 4);
  for (let i = 0; i < shapeCount; i++) {
    const rand = mulberry32(variantSeed + i * 97);
    const cx = rand() * width;
    const cy = rand() * height;
    const r = 40 + rand() * 220;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 === 0 ? withAlpha(c3, 0.16) : withAlpha(c1, 0.14);
    ctx.fill();
  }

  const lineCount = analysis.symbols.length + 2;
  for (let i = 0; i < lineCount; i++) {
    const rand = mulberry32(variantSeed + i * 53 + 11);
    ctx.beginPath();
    ctx.moveTo(rand() * width, rand() * height);
    ctx.lineTo(rand() * width, rand() * height);
    ctx.strokeStyle = withAlpha(c2, 0.35);
    ctx.lineWidth = 1 + rand() * 2;
    ctx.stroke();
  }

  return canvas.toDataURL('image/jpeg', 0.85);
}

function withAlpha(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Deterministic PRNG so the same variantSeed always renders identical art.
function mulberry32(seed: number) {
  let a = seed;
  return function random() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
