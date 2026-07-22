import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTicketDataStore } from '../../stores/ticketDataStore';
import { useArchiveUiStore } from '../../stores/archiveUiStore';
import { useAuthStore } from '../../stores/authStore';
import { LoadingState } from '../../components/ui/LoadingState';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { ArchiveIcon } from '../../components/ui/Icon';
import { ArchiveFilters } from './ArchiveFilters';
import './archive.css';

export function ArchiveList() {
  const user = useAuthStore((s) => s.user);
  const tickets = useTicketDataStore((s) => s.tickets);
  const status = useTicketDataStore((s) => s.status);
  const fetchTickets = useTicketDataStore((s) => s.fetchTickets);
  const filterWorkTypeId = useArchiveUiStore((s) => s.filterWorkTypeId);
  const sortOrder = useArchiveUiStore((s) => s.sortOrder);

  useEffect(() => {
    void fetchTickets(user?.id ?? null);
  }, [user, fetchTickets]);

  const visibleTickets = useMemo(() => {
    const filtered =
      filterWorkTypeId === 'all'
        ? tickets
        : tickets.filter((t) => t.workTypeId === filterWorkTypeId);
    const sorted = [...filtered];
    if (sortOrder === 'newest') sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (sortOrder === 'oldest') sorted.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    else sorted.sort((a, b) => a.title.localeCompare(b.title, 'ko'));
    return sorted;
  }, [tickets, filterWorkTypeId, sortOrder]);

  if (status === 'loading' || status === 'idle') {
    return <LoadingState label="보관함을 불러오는 중이에요..." />;
  }

  if (status === 'error') {
    return (
      <ErrorState
        title="보관함을 불러오지 못했어요"
        onRetry={() => void fetchTickets(user?.id ?? null)}
      />
    );
  }

  return (
    <div className="stack">
      <ArchiveFilters />
      {visibleTickets.length === 0 ? (
        <EmptyState
          icon={<ArchiveIcon size="lg" />}
          title="아직 생성한 티켓이 없어요"
          description="감상문을 작성하고 첫 오리지널 티켓을 만들어보세요."
        />
      ) : (
        <ul className="ticket-grid">
          {visibleTickets.map((ticket) => (
            <li key={ticket.id}>
              <Link to={`/tickets/${ticket.id}`} className="ticket-grid-item">
                <img
                  src={ticket.art.frontImageDataUrl}
                  alt=""
                  className="ticket-grid-item__thumb"
                />
                <span className="ticket-grid-item__title">{ticket.title}</span>
                <span className="ticket-grid-item__type badge">{ticket.workTypeLabel}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
