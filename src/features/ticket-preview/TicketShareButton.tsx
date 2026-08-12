import { useState } from 'react';
import { Button } from '../../components/ui/Button';
import { ShareIcon } from '../../components/ui/Icon';
import { shareTicketImage, ShareError } from './shareTicketImage';
import type { Ticket } from '../../types/ticket';

interface TicketShareButtonProps {
  ticket: Ticket;
}

type ShareState =
  | { status: 'idle' }
  | { status: 'sharing' }
  | { status: 'done'; tone: 'success' | 'info'; message: string }
  | { status: 'error'; message: string };

export function TicketShareButton({ ticket }: TicketShareButtonProps) {
  const [state, setState] = useState<ShareState>({ status: 'idle' });

  async function handleShare() {
    if (state.status === 'sharing') return;
    setState({ status: 'sharing' });
    try {
      const result = await shareTicketImage(ticket);
      setState({ status: 'done', tone: result.tone, message: result.message });
    } catch (err) {
      if (err instanceof ShareError && err.cancelled) {
        setState({ status: 'done', tone: 'info', message: err.message });
        return;
      }
      const message = err instanceof ShareError ? err.message : '공유 중 문제가 발생했습니다.';
      setState({ status: 'error', message });
    }
  }

  return (
    <div className="share-control">
      <Button
        variant="secondary"
        icon={<ShareIcon size="sm" />}
        onClick={() => void handleShare()}
        disabled={state.status === 'sharing'}
      >
        {state.status === 'sharing' ? '공유 준비 중...' : '공유하기'}
      </Button>
      {state.status === 'done' ? (
        <p className={`share-status share-status--${state.tone}`} role="status">
          {state.message}
        </p>
      ) : null}
      {state.status === 'error' ? (
        <p className="share-status share-status--error" role="alert">
          {state.message}
        </p>
      ) : null}
    </div>
  );
}
