import { useState } from 'react';
import Navbar from '../../components/layout/Navbar';
import EventCard from '../../components/events/EventCard';
import Spinner from '../../components/ui/Spinner';
import { useEvents } from '../../hooks/useEvents';

export default function EventListingPage() {
  const [search, setSearch] = useState('');
  const { events, loading, error } = useEvents();

  const filtered = events.filter(e =>
    e.title?.toLowerCase().includes(search.toLowerCase()) ||
    e.venue?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-brand-950">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 py-10">
        <div className="mb-8">
          <h1 className="page-title text-3xl mb-2">Upcoming Events</h1>
          <p className="page-sub">Discover and register for events at your college</p>
        </div>

        <div className="mb-6">
          <div className="relative max-w-md">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              className="input pl-10"
              placeholder="Search events or venues..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading && <div className="py-20"><Spinner size="lg" /></div>}
        {error && <p className="text-red-400 text-center py-10">{error}</p>}
        {!loading && !error && filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-brand-500 text-lg">No events found</p>
            {search && <p className="text-brand-600 text-sm mt-2">Try a different search term</p>}
          </div>
        )}
        {!loading && filtered.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map(event => <EventCard key={event.id} event={event} />)}
          </div>
        )}
      </div>
    </div>
  );
}
