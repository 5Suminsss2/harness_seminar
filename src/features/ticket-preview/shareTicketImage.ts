import type { Ticket } from '../../types/ticket';

// Instagram Story-style vertical ratio (9:16), independent of the PNG
// export's 720x2280 앞+뒷면 합본 — this composition is front-art-only so it
// reads well as a single SNS post image.
const SHARE_WIDTH = 1080;
const SHARE_HEIGHT = 1920;

export class ShareError extends Error {
  cancelled: boolean;

  constructor(message: string, options?: { cancelled?: boolean }) {
    super(message);
    this.name = 'ShareError';
    this.cancelled = options?.cancelled ?? false;
  }
}

export interface ShareResult {
  tone: 'success' | 'info';
  message: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('이미지를 불러오지 못했습니다.'));
    img.src = src;
  });
}

function buildShareFileName(ticket: Ticket): string {
  return `${ticket.title || 'ticket'}-share.png`;
}

export async function renderShareArtCanvas(ticket: Ticket): Promise<HTMLCanvasElement> {
  const canvas = document.createElement('canvas');
  canvas.width = SHARE_WIDTH;
  canvas.height = SHARE_HEIGHT;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new ShareError('공유 이미지를 만들 수 없습니다.');

  let img: HTMLImageElement;
  try {
    img = await loadImage(ticket.art.frontImageDataUrl);
  } catch {
    throw new ShareError('티켓 이미지를 불러오지 못해 공유 이미지를 만들 수 없습니다.');
  }

  // Cover-fit the front art into the full vertical frame (same behavior as
  // ticket-face__art's CSS object-fit: cover, replicated in canvas).
  const scale = Math.max(SHARE_WIDTH / img.width, SHARE_HEIGHT / img.height);
  const drawWidth = img.width * scale;
  const drawHeight = img.height * scale;
  const dx = (SHARE_WIDTH - drawWidth) / 2;
  const dy = (SHARE_HEIGHT - drawHeight) / 2;
  ctx.drawImage(img, dx, dy, drawWidth, drawHeight);

  // Text sits over the AI-generated art rather than a plain surface, so it
  // uses fixed white/gradient values instead of theme tokens (--color-text
  // would be unreadable against arbitrary art colors) — same exception
  // DESIGN.md grants the ticket art canvas itself.
  const gradient = ctx.createLinearGradient(0, SHARE_HEIGHT * 0.55, 0, SHARE_HEIGHT);
  gradient.addColorStop(0, 'rgba(0,0,0,0)');
  gradient.addColorStop(1, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, SHARE_HEIGHT * 0.55, SHARE_WIDTH, SHARE_HEIGHT * 0.45);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '600 30px sans-serif';
  ctx.fillText(ticket.workTypeLabel.toUpperCase(), 64, SHARE_HEIGHT - 220);

  ctx.fillStyle = '#ffffff';
  ctx.font = '700 64px sans-serif';
  ctx.fillText(ticket.title || '오리지널 티켓', 64, SHARE_HEIGHT - 150);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = '400 32px sans-serif';
  ctx.fillText(ticket.analysis.mood, 64, SHARE_HEIGHT - 90);

  return canvas;
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new ShareError('공유 이미지를 만들 수 없습니다.'));
    }, 'image/png');
  });
}

function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function shareTicketImage(ticket: Ticket): Promise<ShareResult> {
  const canvas = await renderShareArtCanvas(ticket);
  const blob = await canvasToBlob(canvas);
  const fileName = buildShareFileName(ticket);
  const file = new File([blob], fileName, { type: 'image/png' });

  if (navigator.share && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({
        files: [file],
        title: ticket.title || '오리지널 티켓',
        text: `${ticket.title} · ${ticket.analysis.mood}`,
      });
      return { tone: 'success', message: '공유했어요.' };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw new ShareError('공유를 취소했어요.', { cancelled: true });
      }
      throw new ShareError('공유 중 문제가 발생했습니다.');
    }
  }

  if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
    try {
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      return {
        tone: 'info',
        message: '이 브라우저는 공유를 지원하지 않아 이미지를 클립보드에 복사했어요.',
      };
    } catch {
      // Clipboard permission denied or unsupported — fall through to download.
    }
  }

  try {
    downloadBlob(blob, fileName);
    return { tone: 'info', message: '이 브라우저는 공유를 지원하지 않아 이미지를 다운로드했어요.' };
  } catch {
    throw new ShareError('공유와 대체 동작(다운로드) 모두 실패했습니다.');
  }
}
