import { TicketFront } from './TicketFront';
import { TicketBack } from './TicketBack';
import type { Ticket } from '../../types/ticket';

interface TicketCardProps {
  ticket: Ticket;
}

export function TicketCard({ ticket }: TicketCardProps) {
  return (
    <div className="ticket-card">
      <TicketFront artDataUrl={ticket.art.frontImageDataUrl} />
      <TicketBack ticket={ticket} />
    </div>
  );
}
