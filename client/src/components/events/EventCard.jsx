import { Link } from 'react-router-dom';
import Badge from '../ui/Badge';
import { formatDate } from '../../utils/dateHelpers';
import { formatINR } from '../../utils/formatCurrency';

export default function EventCard({ event }) {
  const minPrice = event.ticketTypes?.length
    ? Math.min(...event.ticketTypes.map(t => t.price))
    : 0;
  const totalSold = event.ticketTypes?.reduce((s, t) => s + (t.quantitySold || 0), 0) || 0;
  const fillPct = event.capacity ? Math.round((totalSold / event.capacity) * 100) : 0;

  return (
    <div className="bg-brand-900 border border-brand-800 hover:border-brand-600 rounded-xl overflow-hidden transition-all duration-200 group">
      {event.bannerUrl ? (
        <img src={event.bannerUrl} alt={event.title} className="w-full h-36 object-cover group-hover:brightness-110 transition-all" />
      ) : (
        <div className="w-full h-36 bg-gradient-to-br from-brand-800 to-brand-950 flex items-center justify-center">
          <svg className="w-10 h-10 text-brand-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <Badge status={event.status} />
          {minPrice === 0
            ? <span className="text-green-400 text-xs font-semibold">Free</span>
            : <span className="text-brand-200 text-xs font-semibold">from {formatINR(minPrice)}</span>
          }
        </div>
        <h3 className="font-heading font-bold text-white text-base mb-1 line-clamp-1">{event.title}</h3>
        <p className="text-brand-400 text-xs mb-1">{formatDate(event.date)}</p>
        <p className="text-brand-500 text-xs mb-3 flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          </svg>
          {event.venue}
        </p>
        <div className="w-full bg-brand-800 rounded-full h-1 mb-3">
          <div className="bg-brand-600 h-1 rounded-full transition-all" style={{ width: `${Math.min(fillPct, 100)}%` }} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-brand-400 text-xs">{totalSold}/{event.capacity} tickets</span>
          <Link
            to={`/events/${event.id}`}
            className="text-xs font-semibold text-brand-300 hover:text-brand-100 transition-colors"
          >
            View details →
          </Link>
        </div>
      </div>
    </div>
  );
}
