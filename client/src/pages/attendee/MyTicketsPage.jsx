import { DashboardLayout } from '../../components/layout/PageWrapper';
import { TicketCard } from '../../components/tickets/TicketCard';
import Spinner from '../../components/ui/Spinner';
import { useMyTickets } from '../../hooks/useTickets';
import { Link } from 'react-router-dom';

export default function MyTicketsPage() {
  const { tickets, loading, error } = useMyTickets();

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="page-title">My Tickets</h1>
        <p className="page-sub">All your registered events and QR tickets</p>
      </div>

      {loading && <Spinner size="lg" className="py-20" />}
      {error && <p className="text-red-400 py-10 text-center">{error}</p>}

      {!loading && tickets.length === 0 && (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🎟</div>
          <p className="text-brand-400 text-lg mb-2">No tickets yet</p>
          <p className="text-brand-600 text-sm mb-6">Register for an event to get your first ticket</p>
          <Link to="/events" className="btn-primary px-6">Browse Events</Link>
        </div>
      )}

      <div className="space-y-4">
        {tickets.map(ticket => <TicketCard key={ticket.id} ticket={ticket} />)}
      </div>
    </DashboardLayout>
  );
}
