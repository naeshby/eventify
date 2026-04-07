import { useState } from 'react';
import { DashboardLayout } from '../../components/layout/PageWrapper';
import { useAuth } from '../../contexts/AuthContext';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Avatar from '../../components/ui/Avatar';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ displayName: user?.displayName || '', phone: user?.phone || '', college: user?.college || '' });
  const [loading, setLoading] = useState(false);

  async function handleSave(e) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put('/users/profile', form);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setLoading(false); }
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="page-title">Profile</h1>
        <p className="page-sub">Manage your account details</p>
      </div>

      <div className="max-w-lg">
        <div className="flex items-center gap-4 mb-8 p-5 bg-brand-900 border border-brand-800 rounded-2xl">
          <Avatar name={user?.displayName} photoUrl={user?.photoUrl} size="lg" />
          <div>
            <p className="text-white font-semibold text-lg">{user?.displayName || 'No name set'}</p>
            <p className="text-brand-400 text-sm">{user?.email}</p>
            <span className="inline-block mt-1 bg-brand-800 text-brand-300 text-xs px-2.5 py-0.5 rounded-full capitalize">{user?.role}</span>
          </div>
        </div>

        <form onSubmit={handleSave} className="bg-brand-900 border border-brand-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-heading font-semibold text-white text-base mb-2">Edit details</h2>
          <Input label="Full name" value={form.displayName} onChange={e => setForm(p => ({ ...p, displayName: e.target.value }))} />
          <Input label="Phone" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
          <Input label="College / Organisation" placeholder="CT University" value={form.college} onChange={e => setForm(p => ({ ...p, college: e.target.value }))} />
          <div className="input opacity-60 cursor-not-allowed">{user?.email}</div>
          <p className="text-brand-600 text-xs">Email cannot be changed here. Use account settings.</p>
          <Button type="submit" loading={loading} className="w-full">Save Changes</Button>
        </form>
      </div>
    </DashboardLayout>
  );
}
