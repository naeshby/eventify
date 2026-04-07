import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/PageWrapper';
import Input, { Textarea } from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { useEvent } from '../../hooks/useEvents';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function EditEventPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { event, loading } = useEvent(id);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState(null);

  useEffect(() => {
    if (event) {
      setForm({
        title: event.title || '',
        description: event.description || '',
        date: event.date || '',
        endDate: event.endDate || '',
        venue: event.venue || '',
        capacity: event.capacity || '',
        tags: event.tags?.join(', ') || '',
      });
    }
  }, [event]);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put(`/events/${id}`, {
        ...form,
        capacity: parseInt(form.capacity),
        tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      });
      toast.success('Event updated!');
      navigate('/org/events');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update event');
    } finally { setSaving(false); }
  }

  if (loading) return <DashboardLayout><Spinner size="lg" className="py-20" /></DashboardLayout>;
  if (!form) return <DashboardLayout><p className="text-red-400 py-10">Event not found</p></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="page-title">Edit Event</h1>
        <p className="page-sub">{event?.title}</p>
      </div>
      <form onSubmit={handleSave} className="bg-brand-900 border border-brand-800 rounded-2xl p-6 space-y-4 max-w-2xl">
        <Input label="Event title *" value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} />
        <Textarea label="Description" rows={4} value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
        <div className="grid grid-cols-2 gap-4">
          <Input label="Start date & time *" type="datetime-local" value={form.date} onChange={e => setForm(p => ({ ...p, date: e.target.value }))} />
          <Input label="End date & time" type="datetime-local" value={form.endDate} onChange={e => setForm(p => ({ ...p, endDate: e.target.value }))} />
        </div>
        <Input label="Venue *" value={form.venue} onChange={e => setForm(p => ({ ...p, venue: e.target.value }))} />
        <Input label="Capacity *" type="number" value={form.capacity} onChange={e => setForm(p => ({ ...p, capacity: e.target.value }))} />
        <Input label="Tags (comma separated)" value={form.tags} onChange={e => setForm(p => ({ ...p, tags: e.target.value }))} />
        <div className="flex gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={() => navigate('/org/events')} className="flex-1">Cancel</Button>
          <Button type="submit" loading={saving} className="flex-1">Save Changes</Button>
        </div>
      </form>
    </DashboardLayout>
  );
}
