import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useTicketDataStore } from '../stores/ticketDataStore';
import { ArchiveIcon, PlusIcon } from '../components/ui/Icon';
import { EmptyState } from '../components/ui/EmptyState';
import '../features/archive/archive.css';
import './home.css';

export function HomePage() {
  const user = useAuthStore((s) => s.user);
  const tickets = useTicketDataStore((s) => s.tickets);
  const fetchTickets = useTicketDataStore((s) => s.fetchTickets);

  useEffect(() => {
    void fetchTickets(user?.id ?? null);
  }, [user, fetchTickets]);

  const recent = tickets.slice(0, 4);

  return (
    <div className="container stack home-page">
      <section className="home-hero">
        <h1>감상문 한 편이, 소장하고 싶은 티켓이 됩니다</h1>
        <p>
          영화·드라마·연극·뮤지컬을 보고 남긴 감상문을 AI가 분석해 분위기와 색, 상징을 담은
          나만의 수집형 티켓을 만들어 드립니다.
        </p>
        <Link to="/create" className="btn btn--primary">
          <PlusIcon size="sm" />
          티켓 만들기
        </Link>
      </section>

      <section className="stack">
        <h2>최근 생성 티켓</h2>
        {recent.length === 0 ? (
          <EmptyState
            icon={<ArchiveIcon size="lg" />}
            title="아직 만든 티켓이 없어요"
            description="첫 감상문을 남기고 티켓을 만들어보세요."
          />
        ) : (
          <ul className="ticket-grid">
            {recent.map((ticket) => (
              <li key={ticket.id}>
                <Link to={`/tickets/${ticket.id}`} className="ticket-grid-item">
                  <img
                    src={ticket.art.frontImageDataUrl}
                    alt=""
                    className="ticket-grid-item__thumb"
                  />
                  <span className="ticket-grid-item__title">{ticket.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
