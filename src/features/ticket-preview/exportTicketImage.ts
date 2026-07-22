import type { Ticket } from '../../types/ticket';

const CARD_WIDTH = 720;
const CARD_HEIGHT = 1120;
const GAP = 40;

// Resolves an actual color from the CSS variable tokens at export time
// instead of hardcoding hex here, so the exported PNG still comes from
// global.css's tokens (and follows light/dark mode).
function cssVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지를 불러오지 못했습니다.'));
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
): void {
  const words = text.split(' ');
  let line = '';
  let cursorY = y;
  let lines = 0;
  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      ctx.fillText(line, x, cursorY);
      line = word;
      cursorY += lineHeight;
      lines += 1;
      if (lines >= maxLines - 1) break;
    } else {
      line = testLine;
    }
  }
  if (line) ctx.fillText(line, x, cursorY);
}

function drawBack(ctx: CanvasRenderingContext2D, ticket: Ticket, offsetY: number): void {
  ctx.fillStyle = cssVar('--color-surface');
  ctx.fillRect(0, offsetY, CARD_WIDTH, CARD_HEIGHT);
  ctx.strokeStyle = cssVar('--color-border');
  ctx.lineWidth = 1;
  ctx.strokeRect(0.5, offsetY + 0.5, CARD_WIDTH - 1, CARD_HEIGHT - 1);

  ctx.fillStyle = cssVar('--color-text-muted');
  ctx.font = '400 22px sans-serif';
  ctx.fillText(ticket.workTypeLabel, 48, offsetY + 100);

  ctx.fillStyle = cssVar('--color-text');
  ctx.font = '600 40px sans-serif';
  wrapText(ctx, ticket.title, 48, offsetY + 160, CARD_WIDTH - 96, 48, 2);

  ctx.fillStyle = cssVar('--color-text-muted');
  ctx.font = '400 24px sans-serif';
  wrapText(ctx, ticket.analysis.summary, 48, offsetY + 280, CARD_WIDTH - 96, 34, 4);

  ctx.fillStyle = cssVar('--color-text-muted');
  ctx.font = '400 20px sans-serif';
  const date = new Date(ticket.createdAt).toLocaleDateString('ko-KR');
  ctx.fillText(ticket.analysis.mood, 48, offsetY + CARD_HEIGHT - 64);
  ctx.textAlign = 'right';
  ctx.fillText(date, CARD_WIDTH - 48, offsetY + CARD_HEIGHT - 64);
  ctx.textAlign = 'left';
}

export async function renderTicketExportCanvas(ticket: Ticket): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT * 2 + GAP;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('캔버스를 생성할 수 없습니다.');

  ctx.fillStyle = cssVar('--color-bg');
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const frontImg = await loadImage(ticket.art.frontImageDataUrl);
  ctx.drawImage(frontImg, 0, 0, CARD_WIDTH, CARD_HEIGHT);

  drawBack(ctx, ticket, CARD_HEIGHT + GAP);

  return canvas;
}

export async function downloadTicketImage(ticket: Ticket): Promise<void> {
  const canvas = await renderTicketExportCanvas(ticket);
  const url = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = url;
  link.download = `${ticket.title || 'ticket'}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
