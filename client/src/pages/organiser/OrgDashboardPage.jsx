import { DashboardLayout } from '../../components/layout/PageWrapper';
import StatsCard from '../../components/charts/StatsCard';
import { RegistrationsChart, RevenueChart } from '../../components/charts/Charts';
import Spinner from '../../components/ui/Spinner';
import Badge from '../../components/ui/Badge';
import { useAnalytics } from '../../hooks/useAnalytics';
import { formatINR } from '../../utils/formatCurrency';
import { formatDate } from '../../utils/dateHelpers';

export default function OrgDashboardPage() {
  const { overview, daily, eventStats, loading } = useAnalytics();

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-sub">Live overview of your events</p>
      </div>

      {loading ? <Spinner size="lg" className="py-20" /> : (
        <>
          {/* Stats grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatsCard label="Total Revenue" value={overview ? formatINR(overview.totalRevenue) : '₹0'} sub="All paid registrations" />
            <StatsCard label="Registrations" value={overview?.totalRegistrations ?? 0} sub={`${overview?.checkedIn ?? 0} checked in`} />
            <StatsCard label="Check-in Rate" value={`${overview?.checkInRate ?? 0}%`} sub="Of paid attendees" subUp={overview?.checkInRate > 70} />
            <StatsCard label="Active Events" value={overview?.activeEvents ?? 0} sub="Published & live" />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2 bg-brand-900 border border-brand-800 rounded-2xl p-5">
              <h2 className="section-title mb-1">Registrations (14 days)</h2>
              <div className="flex items-center gap-4 mb-4 text-xs text-brand-400">
                <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-brand-600 inline-block" /> Registrations</span>
                <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-brand-300 inline-block border-dashed" /> Check-ins</span>
              </div>
              <RegistrationsChart data={daily} />
            </div>
            <div className="bg-brand-900 border border-brand-800 rounded-2xl p-5">
              <h2 className="section-title mb-1">Revenue by event</h2>
              <p className="text-brand-500 text-xs mb-3">Total ticket revenue</p>
              <RevenueChart data={eventStats} />
            </div>
          </div>

          {/* Top events table */}
          {eventStats.length > 0 && (
            <div className="bg-brand-900 border border-brand-800 rounded-2xl overflow-hidden">
              <div className="px-5 py-4 border-b border-brand-800">
                <h2 className="section-title mb-0">Top events by revenue</h2>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-brand-800">
                    <th className="text-left px-5 py-3 text-brand-400 text-xs font-medium">Event</th>
                    <th className="text-right px-5 py-3 text-brand-400 text-xs font-medium">Registrations</th>
                    <th className="text-right px-5 py-3 text-brand-400 text-xs font-medium">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {eventStats.slice(0, 5).map((ev, i) => (
                    <tr key={ev.eventId} className="border-b border-brand-800 last:border-0 hover:bg-brand-800/40 transition-colors">
                      <td className="px-5 py-3 text-white font-medium">{ev.eventTitle}</td>
                      <td className="px-5 py-3 text-brand-300 text-right">{ev.count}</td>
                      <td className="px-5 py-3 text-brand-200 font-semibold text-right">{formatINR(ev.revenue)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </DashboardLayout>
  );
}
