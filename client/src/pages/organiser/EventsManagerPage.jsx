import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/PageWrapper';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import { useOrgEvents } from '../../hooks/useEvents';
import api from '../../services/api';
import { formatDate } from '../../utils/dateHelpers';
import { formatINR } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';

export default function EventsManagerPage() {
  const { events, loading, refetch } = useOrgEvents();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState(null);

  async function handleTogglePublish(event) {
    setToggling(event.id);
    try {
      const res = await api.post(`/events/${event.id}/publish`);
      toast.success(`Event ${res.data.status === 'published' ? 'published' : 'unpublished'}`);
      refetch();
    } catch { toast.error('Failed to update event status'); }
    finally { setToggling(null); }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/events/${deleteTarget.id}`);
      toast.success('Event closed');
      setDeleteTarget(null);
      refetch();
    } catch { toast.error('Failed to delete event'); }
    finally { setDeleting(false); }
  }

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">My Events</h1>
          <p className="page-sub">Manage all your events</p>
        </div>
        <Link to="/org/events/create" className="btn-primary px-4 py-2 text-sm">+ Create Event</Link>
      </div>

      {loading ? <Spinner size="lg" className="py-16" /> : (
        <div className="bg-brand-900 border border-brand-800 rounded-2xl overflow-hidden">
          {events.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-brand-400 mb-4">No events yet</p>
              <Link to="/org/events/create" className="btn-primary px-6">Create your first event</Link>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-800 bg-brand-950/50">
                  {['Event', 'Date', 'Status', 'Sold', 'Revenue', 'Actions'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-brand-400 text-xs font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {events.map(event => {
                  const sold = event.ticketTypes?.reduce((s, t) => s + (t.quantitySold || 0), 0) || 0;
                  const revenue = event.ticketTypes?.reduce((s, t) => s + (t.quantitySold || 0) * t.price, 0) || 0;
                  return (
                    <tr key={event.id} className="border-b border-brand-800 last:border-0 hover:bg-brand-800/30 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-white font-medium line-clamp-1">{event.title}</p>
                        <p className="text-brand-500 text-xs">{event.venue}</p>
                      </td>
                      <td className="px-4 py-3 text-brand-300 whitespace-nowrap">{formatDate(event.date)}</td>
                      <td className="px-4 py-3"><Badge status={event.status} /></td>
                      <td className="px-4 py-3 text-brand-300">{sold}/{event.capacity}</td>
                      <td className="px-4 py-3 text-brand-200 font-semibold">{formatINR(revenue)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link to={`/org/events/${event.id}/edit`} className="text-xs text-brand-400 hover:text-brand-200 transition-colors px-2 py-1 rounded hover:bg-brand-800">Edit</Link>
                          <button
                            onClick={() => handleTogglePublish(event)}
                            disabled={toggling === event.id || event.status === 'closed'}
                            className="text-xs text-brand-400 hover:text-brand-200 transition-colors px-2 py-1 rounded hover:bg-brand-800 disabled:opacity-40"
                          >
                            {toggling === event.id ? '...' : event.status === 'published' ? 'Unpublish' : 'Publish'}
                          </button>
                          <button
                            onClick={() => setDeleteTarget(event)}
                            disabled={event.status === 'closed'}
                            className="text-xs text-red-500 hover:text-red-300 transition-colors px-2 py-1 rounded hover:bg-red-900/20 disabled:opacity-40"
                          >
                            Close
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      <Modal isOpen={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Close event?" size="sm">
        <p className="text-brand-300 text-sm mb-5">
          Close <strong className="text-white">"{deleteTarget?.title}"</strong>? Registration will stop but existing tickets remain valid.
        </p>
        <div className="flex gap-3">
          <Button variant="secondary" onClick={() => setDeleteTarget(null)} className="flex-1">Cancel</Button>
          <Button variant="danger" loading={deleting} onClick={handleDelete} className="flex-1">Close Event</Button>
        </div>
      </Modal>
    </DashboardLayout>
  );
}
