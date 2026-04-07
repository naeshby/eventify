import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/PageWrapper';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Spinner from '../../components/ui/Spinner';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function TenantsPage() {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ collegeName: '', slug: '', plan: 'free' });

  async function fetchTenants() {
    setLoading(true);
    try {
      const res = await api.get('/tenants');
      setTenants(res.data.tenants || []);
    } catch { toast.error('Failed to load colleges'); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchTenants(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!form.collegeName || !form.slug) { toast.error('College name and slug required'); return; }
    setCreating(true);
    try {
      await api.post('/tenants', form);
      toast.success('College onboarded!');
      setShowCreate(false);
      setForm({ collegeName: '', slug: '', plan: 'free' });
      fetchTenants();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to create college'); }
    finally { setCreating(false); }
  }

  async function handleSuspend(tenant) {
    try {
      const res = await api.patch(`/tenants/${tenant.id}/suspend`);
      toast.success(res.data.message);
      fetchTenants();
    } catch { toast.error('Failed to update status'); }
  }

  return (
    <DashboardLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="page-title">Colleges</h1>
          <p className="page-sub">Manage all onboarded institutions</p>
        </div>
        <Button onClick={() => setShowCreate(true)} className="px-4 py-2 text-sm">+ Onboard College</Button>
      </div>

      {loading ? <Spinner size="lg" className="py-16" /> : (
        <div className="bg-brand-900 border border-brand-800 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-800 bg-brand-950/30">
                {['College', 'Slug', 'Plan', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-brand-400 text-xs font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {tenants.map(t => (
                <tr key={t.id} className="border-b border-brand-800 last:border-0 hover:bg-brand-800/30">
                  <td className="px-4 py-3 text-white font-medium">{t.collegeName}</td>
                  <td className="px-4 py-3 text-brand-400 font-mono text-xs">{t.slug}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full ${t.plan === 'pro' ? 'bg-brand-900 text-brand-300 border border-brand-700' : 'bg-brand-800 text-brand-500'}`}>
                      {t.plan}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full ${t.isActive ? 'text-green-400 bg-green-900/30' : 'text-red-400 bg-red-900/30'}`}>
                      {t.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleSuspend(t)}
                      className={`text-xs px-3 py-1 rounded-lg transition-colors ${t.isActive ? 'text-red-400 hover:bg-red-900/20' : 'text-green-400 hover:bg-green-900/20'}`}
                    >
                      {t.isActive ? 'Suspend' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {tenants.length === 0 && <p className="text-center py-12 text-brand-500">No colleges onboarded yet</p>}
        </div>
      )}

      <Modal isOpen={showCreate} onClose={() => setShowCreate(false)} title="Onboard New College" size="sm">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input label="College name" placeholder="CT University" value={form.collegeName} onChange={e => setForm(p => ({ ...p, collegeName: e.target.value }))} required />
          <Input label="Slug (URL identifier)" placeholder="ct-university" value={form.slug} onChange={e => setForm(p => ({ ...p, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }))} required />
          <div>
            <label className="label">Plan</label>
            <select className="input" value={form.plan} onChange={e => setForm(p => ({ ...p, plan: e.target.value }))}>
              <option value="free">Free</option>
              <option value="pro">Pro</option>
            </select>
          </div>
          <Button type="submit" loading={creating} className="w-full">Onboard College</Button>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
