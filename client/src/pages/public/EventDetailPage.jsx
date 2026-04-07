import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import TicketTypeSelector from '../../components/events/TicketTypeSelector';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import { useEvent } from '../../hooks/useEvents';
import { useAuth } from '../../contexts/AuthContext';
import { formatDate } from '../../utils/dateHelpers';
import { formatINR } from '../../utils/formatCurrency';

export default function EventDetailPage() {
  const { id } = useParams();
  const { event, loading, error } = useEvent(id);
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedTicket, setSelectedTicket] = useState(null);

  function handleRegister() {
    if (!user) { navigate('/login', { state: { from: `/events/${id}` } }); return; }
    if (!selectedTicket) return;
    navigate(`/register/${id}`, { state: { ticketType: selectedTicket } });
  }

  if (loading) return <div className="min-h-screen bg-brand-950"><Navbar /><div className="py-32"><Spinner size="lg" /></div></div>;
  if (error || !event) return (
    <div className="min-h-screen bg-brand-950"><Navbar />
      <div className="text-center py-32">
        <p className="text-red-400 text-lg">{error || 'Event not found'}</p>
        <Link to="/events" className="text-brand-400 text-sm mt-4 inline-block hover:text-brand-200">← Back to events</Link>
      </div>
    </div>
  );

  const totalSold = event.ticketTypes?.reduce((s, t) => s + (t.quantitySold || 0), 0) || 0;
  const fillPct = event.capacity ? Math.round((totalSold / event.capacity) * 100) : 0;

  return (
    <div className="min-h-screen bg-brand-950">
      <Navbar />

      {/* Banner */}
      {event.bannerUrl ? (
        <div className="w-full h-56 sm:h-72 overflow-hidden">
          <img src={event.bannerUrl} alt={event.title} className="w-full h-full object-cover brightness-75" />
        </div>
      ) : (
        <div className="w-full h-32 bg-gradient-to-r from-brand-900 to-brand-800" />
      )}

      <div className="max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left — event info */}
        <div className="lg:col-span-2 space-y-6">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <Badge status={event.status} />
              {event.tags?.map(tag => (
                <span key={tag} className="text-xs bg-brand-800 text-brand-300 px-2.5 py-1 rounded-full border border-brand-700">{tag}</span>
              ))}
            </div>
            <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-white mb-3">{event.title}</h1>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-brand-300">
                <svg className="w-4 h-4 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                {formatDate(event.date)}{event.endDate && ` — ${formatDate(event.endDate)}`}
              </div>
              <div className="flex items-center gap-2 text-brand-300">
                <svg className="w-4 h-4 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                </svg>
                {event.venue}
              </div>
            </div>
          </div>

          <div className="divider" />

          <div>
            <h2 className="section-title">About this event</h2>
            <p className="text-brand-300 text-sm leading-relaxed whitespace-pre-line">{event.description || 'No description provided.'}</p>
          </div>

          <div>
            <h2 className="section-title">Capacity</h2>
            <div className="flex items-center justify-between text-sm text-brand-400 mb-2">
              <span>{totalSold} registered</span>
              <span>{event.capacity} total</span>
            </div>
            <div className="w-full bg-brand-800 rounded-full h-2">
              <div className="bg-brand-600 h-2 rounded-full" style={{ width: `${Math.min(fillPct, 100)}%` }} />
            </div>
            <p className="text-brand-500 text-xs mt-1">{fillPct}% filled</p>
          </div>
        </div>

        {/* Right — ticket selection */}
        <div className="lg:col-span-1">
          <div className="sticky top-24 bg-brand-900 border border-brand-800 rounded-2xl p-5 space-y-5">
            <div>
              <h2 className="font-heading font-bold text-white text-lg mb-1">Select a ticket</h2>
              {event.ticketTypes?.length > 0 ? (
                <p className="text-brand-400 text-xs">
                  From {formatINR(Math.min(...event.ticketTypes.map(t => t.price)))}
                </p>
              ) : null}
            </div>

            {event.status === 'closed' ? (
              <div className="bg-brand-800 rounded-xl p-4 text-center">
                <p className="text-brand-400 text-sm">Registration for this event is closed.</p>
              </div>
            ) : (
              <>
                <TicketTypeSelector
                  ticketTypes={event.ticketTypes || []}
                  selected={selectedTicket}
                  onSelect={setSelectedTicket}
                />
                {selectedTicket && (
                  <div className="border-t border-brand-800 pt-4">
                    <div className="flex justify-between text-sm mb-4">
                      <span className="text-brand-400">Total</span>
                      <span className="text-white font-bold text-lg">
                        {selectedTicket.price === 0 ? 'Free' : formatINR(selectedTicket.price)}
                      </span>
                    </div>
                  </div>
                )}
                <button
                  onClick={handleRegister}
                  disabled={!selectedTicket}
                  className="btn-primary w-full text-sm"
                >
                  {!user ? 'Sign in to Register' : 'Register Now →'}
                </button>
                {!user && (
                  <p className="text-brand-500 text-xs text-center">
                    <Link to="/login" className="text-brand-300 hover:text-white underline">Sign in</Link> or <Link to="/register" className="text-brand-300 hover:text-white underline">create an account</Link>
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
