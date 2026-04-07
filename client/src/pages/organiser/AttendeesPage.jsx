import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/PageWrapper';
import Badge from '../../components/ui/Badge';
import Spinner from '../../components/ui/Spinner';
import { useOrgEvents } from '../../hooks/useEvents';
import { useEventRegistrations } from '../../hooks/useTickets';
import api from '../../services/api';
import { formatDate } from '../../utils/dateHelpers';
import { formatINR } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';

export default function AttendeesPage() {
  const { events } = useOrgEvents();
  const [selectedEventId, setSelectedEventId] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const { registrations, loading } = useEventRegistrations(selectedEventId);
  const [exporting, setExporting] = useState(false);

  const filtered = registrations.filter(r => {
    const matchSearch = !search ||
      r.attendeeName?.toLowerCase().includes(search.toLowerCase()) ||
      r.attendeeEmail?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = !statusFilter ||
      (statusFilter === 'checked-in' ? r.checkedIn : !r.checkedIn);
    return matchSearch && matchStatus;
  });

  async function handleExport() {
    if (!selectedEventId) { toast.error('Select an event first'); return; }
    setExporting(true);
    try {
      const res = await api.get(`/registrations/export/${selectedEventId}`, { responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([res.data]));
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendees-${selectedEventId}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('CSV downloaded');
    } catch { toast.error('Export failed'); }
    finally { setExporting(false); }
  }

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
        <div>
          <h1 className="page-title">Attendees</h1>
          <p className="page-sub">View and export attendee data</p>
        </div>
        <button onClick={handleExport} disabled={!selectedEventId || exporting} className="btn-secondary text-sm px-4 py-2 text-brand-300 border-brand-700 hover:bg-brand-800 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2">
          {exporting ? <span className="spinner w-4 h-4" /> : '⬇'}
          Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <select className="input w-auto" value={selectedEventId} onChange={e => setSelectedEventId(e.target.value)}>
          <option value="">Select event...</option>
          {events.map(ev => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
        </select>
        <input className="input w-48" placeholder="Search name/email..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="input w-auto" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">All statuses</option>
          <option value="checked-in">Checked in</option>
          <option value="not-checked-in">Not checked in</option>
        </select>
      </div>

      {!selectedEventId && (
        <div className="text-center py-16 text-brand-500">Select an event to view attendees</div>
      )}

      {selectedEventId && loading && <Spinner size="lg" className="py-16" />}

      {selectedEventId && !loading && (
        <div className="bg-brand-900 border border-brand-800 rounded-2xl overflow-auto">
          {filtered.length === 0 ? (
            <p className="text-center py-12 text-brand-500">No attendees match your filters</p>
          ) : (
            <>
              <div className="px-5 py-3 border-b border-brand-800 text-xs text-brand-500">{filtered.length} attendee{filtered.length !== 1 ? 's' : ''}</div>
              <table className="w-full text-sm min-w-[700px]">
                <thead>
                  <tr className="border-b border-brand-800 bg-brand-950/30">
                    {['Name', 'Email', 'Phone', 'College', 'Ticket', 'Paid', 'Status', 'Registered'].map(h => (
                      <th key={h} className="text-left px-4 py-3 text-brand-400 text-xs font-medium whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(r => (
                    <tr key={r.id} className="border-b border-brand-800 last:border-0 hover:bg-brand-800/30 transition-colors">
                      <td className="px-4 py-3 text-white font-medium">{r.attendeeName}</td>
                      <td className="px-4 py-3 text-brand-300">{r.attendeeEmail}</td>
                      <td className="px-4 py-3 text-brand-400">{r.attendeePhone || '—'}</td>
                      <td className="px-4 py-3 text-brand-400">{r.college || '—'}</td>
                      <td className="px-4 py-3 text-brand-300">{r.ticketTypeName}</td>
                      <td className="px-4 py-3 text-brand-200 font-semibold">{formatINR(r.amountPaid)}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${r.checkedIn ? 'bg-green-900/40 text-green-400' : 'bg-brand-800 text-brand-400'}`}>
                          {r.checkedIn ? 'Checked in' : 'Registered'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-brand-500 whitespace-nowrap">
                        {r.createdAt?.toDate ? formatDate(r.createdAt.toDate().toISOString()) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      )}
    </DashboardLayout>
  );
}
