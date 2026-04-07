import { useState, useEffect } from 'react';
import { DashboardLayout } from '../../components/layout/PageWrapper';
import Spinner from '../../components/ui/Spinner';
import Avatar from '../../components/ui/Avatar';
import api from '../../services/api';
import toast from 'react-hot-toast';

const ROLES = ['attendee', 'organiser', 'volunteer', 'admin'];

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [search, setSearch] = useState('');

  async function fetchUsers() {
    setLoading(true);
    try {
      const res = await api.get('/users');
      setUsers(res.data.users || []);
    } catch { toast.error('Failed to load users'); }
    finally { setLoading(false); }
  }

  useEffect(() => { fetchUsers(); }, []);

  async function handleRoleChange(uid, role) {
    setUpdating(uid);
    try {
      await api.put(`/users/${uid}/role`, { role });
      setUsers(prev => prev.map(u => u.uid === uid ? { ...u, role } : u));
      toast.success('Role updated');
    } catch { toast.error('Failed to update role'); }
    finally { setUpdating(null); }
  }

  const filtered = users.filter(u =>
    !search ||
    u.displayName?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="page-title">Users</h1>
        <p className="page-sub">Manage user roles across the platform</p>
      </div>

      <div className="mb-4">
        <input className="input max-w-xs" placeholder="Search name or email..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? <Spinner size="lg" className="py-16" /> : (
        <div className="bg-brand-900 border border-brand-800 rounded-2xl overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-brand-800 bg-brand-950/30">
                {['User', 'Email', 'Role', 'Tenant ID'].map(h => (
                  <th key={h} className="text-left px-4 py-3 text-brand-400 text-xs font-medium">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.uid} className="border-b border-brand-800 last:border-0 hover:bg-brand-800/30">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={u.displayName} photoUrl={u.photoUrl} size="sm" />
                      <span className="text-white font-medium">{u.displayName || '(no name)'}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-brand-300">{u.email}</td>
                  <td className="px-4 py-3">
                    {u.role === 'superadmin' ? (
                      <span className="text-brand-300 text-xs font-mono">superadmin</span>
                    ) : (
                      <select
                        value={u.role}
                        disabled={updating === u.uid}
                        onChange={e => handleRoleChange(u.uid, e.target.value)}
                        className="bg-brand-800 border border-brand-700 text-brand-200 text-xs rounded-lg px-2 py-1 focus:outline-none focus:border-brand-500"
                      >
                        {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
                      </select>
                    )}
                  </td>
                  <td className="px-4 py-3 text-brand-500 font-mono text-xs">{u.tenantId || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="text-center py-12 text-brand-500">No users found</p>}
        </div>
      )}
    </DashboardLayout>
  );
}
