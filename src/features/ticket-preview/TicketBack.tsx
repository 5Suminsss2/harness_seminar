import type { Ticket } from '../../types/ticket';

interface TicketBackProps {
  ticket: Pick<Ticket, 'title' | 'workTypeLabel' | 'analysis' | 'createdAt'>;
}

// Info-centric back face — real HTML/CSS text rendered separately from the
// generated art (CLAUDE.md: "텍스트 정보는 이미지 생성 결과 위에 HTML/CSS로
// 별도 렌더링할 것").
export function TicketBack({ ticket }: TicketBackProps) {
  const date = new Date(ticket.createdAt).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="ticket-face ticket-face--back">
      <div>
        <p className="ticket-back__work-type">{ticket.workTypeLabel}</p>
        <h3 className="ticket-back__title">{ticket.title}</h3>
        <p className="ticket-back__summary">{ticket.analysis.summary}</p>
      </div>
      <div className="ticket-back__meta">
        <span>{ticket.analysis.mood}</span>
        <span>{date}</span>
      </div>
    </div>
  );
}
