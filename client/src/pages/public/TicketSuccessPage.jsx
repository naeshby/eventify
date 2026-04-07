import { useLocation, Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import { formatINR } from '../../utils/formatCurrency';

export default function TicketSuccessPage() {
  const { state } = useLocation();

  return (
    <div className="min-h-screen bg-brand-950">
      <Navbar />
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        {/* Animated checkmark */}
        <div className="w-20 h-20 rounded-full bg-green-900/40 border-2 border-green-600 flex items-center justify-center mx-auto mb-6 animate-fade-in">
          <svg className="w-10 h-10 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="font-heading font-extrabold text-3xl text-white mb-2">Booking Confirmed!</h1>
        <p className="text-brand-300 mb-8">Your ticket has been generated and emailed to you with a QR code attachment.</p>

        {state && (
          <div className="bg-brand-900 border border-brand-700 rounded-2xl p-6 mb-8 text-left space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-brand-400">Event</span>
              <span className="text-white font-medium">{state.eventTitle}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-brand-400">Ticket type</span>
              <span className="text-white font-medium">{state.ticketTypeName}</span>
            </div>
            {state.amount > 0 && (
              <div className="flex justify-between text-sm">
                <span className="text-brand-400">Amount paid</span>
                <span className="text-brand-200 font-bold">{formatINR(state.amount)}</span>
              </div>
            )}
          </div>
        )}

        <div className="bg-brand-900 border border-brand-800 rounded-xl p-4 mb-6 flex items-center gap-3">
          <div className="text-2xl">📧</div>
          <p className="text-brand-300 text-sm text-left">Check your email — your QR ticket has been sent. Show it at the venue entrance for check-in.</p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/my-tickets" className="btn-primary flex-1 py-3">
            View My Tickets
          </Link>
          <Link to="/events" className="btn-secondary flex-1 py-3">
            Browse More Events
          </Link>
        </div>
      </div>
    </div>
  );
}
