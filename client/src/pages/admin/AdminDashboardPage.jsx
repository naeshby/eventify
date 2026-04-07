import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/PageWrapper';
import StatsCard from '../../components/charts/StatsCard';
import Spinner from '../../components/ui/Spinner';
import api from '../../services/api';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/overview'),
      api.get('/tenants'),
      api.get('/users'),
    ]).then(([ov, ten, usr]) => {
      setData({ overview: ov.data, tenants: ten.data.tenants, users: usr.data.users });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="page-title">Super Admin</h1>
        <p className="page-sub">Platform-wide overview across all colleges</p>
      </div>

      {loading ? <Spinner size="lg" className="py-20" /> : (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatsCard label="Total Colleges" value={data?.tenants?.length ?? 0} />
            <StatsCard label="Total Users" value={data?.users?.length ?? 0} />
            <StatsCard label="Total Revenue" value={data?.overview ? `₹${data.overview.totalRevenue?.toLocaleString('en-IN')}` : '₹0'} />
            <StatsCard label="Total Registrations" value={data?.overview?.totalRegistrations ?? 0} />
          </div>

          <div className="bg-brand-900 border border-brand-800 rounded-2xl overflow-hidden">
            <div className="px-5 py-4 border-b border-brand-800 flex items-center justify-between">
              <h2 className="section-title mb-0">Colleges</h2>
              <Link to="/admin/tenants" className="text-brand-400 hover:text-brand-200 text-xs transition-colors">View all →</Link>
            </div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-brand-800 bg-brand-950/30">
                  {['College', 'Slug', 'Plan', 'Status'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-brand-400 text-xs font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(data?.tenants || []).slice(0, 8).map(t => (
                  <tr key={t.id} className="border-b border-brand-800 last:border-0 hover:bg-brand-800/30 transition-colors">
                    <td className="px-4 py-3 text-white font-medium">{t.collegeName}</td>
                    <td className="px-4 py-3 text-brand-400 font-mono text-xs">{t.slug}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${t.plan === 'pro' ? 'bg-brand-900 text-brand-300 border border-brand-700' : 'bg-brand-800 text-brand-500'}`}>
                        {t.plan || 'free'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-1 rounded-full ${t.isActive ? 'text-green-400 bg-green-900/30' : 'text-red-400 bg-red-900/30'}`}>
                        {t.isActive ? 'Active' : 'Suspended'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </DashboardLayout>
  );
}
