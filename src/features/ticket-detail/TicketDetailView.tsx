import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTicketDataStore } from '../../stores/ticketDataStore';
import { useAuthStore } from '../../stores/authStore';
import { LoadingState } from '../../components/ui/LoadingState';
import { EmptyState } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';
import { ChevronLeftIcon, DownloadIcon } from '../../components/ui/Icon';
import { TicketCard } from '../ticket-preview/TicketCard';
import { downloadTicketImage } from '../ticket-preview/exportTicketImage';
import { TicketShareButton } from '../ticket-preview/TicketShareButton';
import '../ticket-preview/ticket-preview.css';
import '../ticket-create/ticket-create.css';
import './ticket-detail.css';

export function TicketDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const status = useTicketDataStore((s) => s.status);
  const fetchTickets = useTicketDataStore((s) => s.fetchTickets);
  const ticket = useTicketDataStore((s) => (id ? s.tickets.find((t) => t.id === id) : undefined));

  useEffect(() => {
    if (status === 'idle') {
      void fetchTickets(user?.id ?? null);
    }
  }, [status, user, fetchTickets]);

  if (status === 'loading' || status === 'idle') {
    return <LoadingState label="티켓을 불러오는 중이에요..." />;
  }

  if (!ticket) {
    return (
      <EmptyState
        title="티켓을 찾을 수 없어요"
        description="삭제되었거나 존재하지 않는 티켓입니다."
        action={
          <Button variant="secondary" onClick={() => navigate('/archive')}>
            보관함으로
          </Button>
        }
      />
    );
  }

  return (
    <div className="container ticket-detail">
      <Button
        variant="ghost"
        icon={<ChevronLeftIcon size="sm" />}
        onClick={() => navigate('/archive')}
      >
        보관함으로
      </Button>
      <TicketCard ticket={ticket} />
      <section className="ticket-detail__info">
        <h2>감상문</h2>
        <p>{ticket.reviewText}</p>
        <dl className="analysis-result">
          <div>
            <dt>전체 분위기</dt>
            <dd>{ticket.analysis.mood}</dd>
          </div>
          <div>
            <dt>핵심 감정</dt>
            <dd>{ticket.analysis.emotion}</dd>
          </div>
          <div>
            <dt>시각적 상징</dt>
            <dd>{ticket.analysis.symbols.join(', ')}</dd>
          </div>
        </dl>
      </section>
      <div className="ticket-actions">
        <Button
          variant="secondary"
          icon={<DownloadIcon size="sm" />}
          onClick={() => void downloadTicketImage(ticket)}
        >
          이미지 저장
        </Button>
        <TicketShareButton ticket={ticket} />
      </div>
    </div>
  );
}
