import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../../components/layout/PageWrapper';
import Input, { Textarea } from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import api from '../../services/api';
import toast from 'react-hot-toast';

const STEPS = ['Details', 'Ticket Types', 'Review'];

function TicketTypeField({ tt, idx, onChange, onRemove }) {
  return (
    <div className="bg-brand-800 border border-brand-700 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-brand-300 text-sm font-semibold">Ticket type {idx + 1}</span>
        {idx > 0 && <button onClick={onRemove} className="text-red-400 text-xs hover:text-red-300">Remove</button>}
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="col-span-3 sm:col-span-1">
          <Input label="Name" placeholder="Standard" value={tt.name} onChange={e => onChange('name', e.target.value)} />
        </div>
        <div>
          <Input label="Price (₹)" type="number" min="0" placeholder="499" value={tt.price} onChange={e => onChange('price', e.target.value)} />
        </div>
        <div>
          <Input label="Quantity" type="number" min="1" placeholder="100" value={tt.quantityAvailable} onChange={e => onChange('quantityAvailable', e.target.value)} />
        </div>
      </div>
    </div>
  );
}

export default function CreateEventPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [details, setDetails] = useState({
    title: '', description: '', date: '', endDate: '', venue: '', capacity: '', tags: '',
  });
  const [ticketTypes, setTicketTypes] = useState([{ name: 'Standard', price: '', quantityAvailable: '' }]);

  function updateTicketType(idx, field, value) {
    setTicketTypes(prev => prev.map((tt, i) => i === idx ? { ...tt, [field]: value } : tt));
  }

  function addTicketType() {
    setTicketTypes(prev => [...prev, { name: '', price: '', quantityAvailable: '' }]);
  }

  function removeTicketType(idx) {
    setTicketTypes(prev => prev.filter((_, i) => i !== idx));
  }

  async function handleSubmit(publish = false) {
    if (!details.title || !details.date || !details.venue || !details.capacity) {
      toast.error('Fill in all required event details'); setStep(0); return;
    }
    const invalidTT = ticketTypes.some(tt => !tt.name || tt.price === '' || !tt.quantityAvailable);
    if (invalidTT) { toast.error('Fill in all ticket type fields'); setStep(1); return; }

    setLoading(true);
    try {
      const payload = {
        ...details,
        tags: details.tags ? details.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        capacity: parseInt(details.capacity),
        ticketTypes: ticketTypes.map(tt => ({
          name: tt.name,
          price: parseFloat(tt.price) || 0,
          quantityAvailable: parseInt(tt.quantityAvailable),
        })),
      };

      const res = await api.post('/events', payload);
      const eventId = res.data.event.id;

      if (publish) {
        await api.post(`/events/${eventId}/publish`);
        toast.success('Event created and published!');
      } else {
        toast.success('Event saved as draft');
      }
      navigate('/org/events');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create event');
    } finally { setLoading(false); }
  }

  return (
    <DashboardLayout>
      <div className="mb-6">
        <h1 className="page-title">Create Event</h1>
        <p className="page-sub">Fill in details and set up ticket types</p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2">
            <button
              onClick={() => i < step && setStep(i)}
              className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-colors ${
                i === step ? 'bg-brand-600 text-white' : i < step ? 'bg-brand-700 text-brand-200 cursor-pointer hover:bg-brand-600' : 'bg-brand-800 text-brand-500'
              }`}
            >{i + 1}</button>
            <span className={`text-sm ${i === step ? 'text-white font-medium' : 'text-brand-500'}`}>{s}</span>
            {i < STEPS.length - 1 && <div className="w-8 h-px bg-brand-800 mx-1" />}
          </div>
        ))}
      </div>

      {/* Step 1: Details */}
      {step === 0 && (
        <div className="bg-brand-900 border border-brand-800 rounded-2xl p-6 space-y-4 max-w-2xl">
          <Input label="Event title *" placeholder="TechFest 2026" value={details.title} onChange={e => setDetails(p => ({ ...p, title: e.target.value }))} />
          <Textarea label="Description" rows={4} placeholder="Tell attendees about your event..." value={details.description} onChange={e => setDetails(p => ({ ...p, description: e.target.value }))} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Start date & time *" type="datetime-local" value={details.date} onChange={e => setDetails(p => ({ ...p, date: e.target.value }))} />
            <Input label="End date & time" type="datetime-local" value={details.endDate} onChange={e => setDetails(p => ({ ...p, endDate: e.target.value }))} />
          </div>
          <Input label="Venue *" placeholder="CT University Auditorium" value={details.venue} onChange={e => setDetails(p => ({ ...p, venue: e.target.value }))} />
          <Input label="Total capacity *" type="number" min="1" placeholder="500" value={details.capacity} onChange={e => setDetails(p => ({ ...p, capacity: e.target.value }))} />
          <Input label="Tags (comma separated)" placeholder="tech, workshop, hackathon" value={details.tags} onChange={e => setDetails(p => ({ ...p, tags: e.target.value }))} />
          <Button onClick={() => setStep(1)} className="w-full mt-2">Next: Ticket Types →</Button>
        </div>
      )}

      {/* Step 2: Ticket types */}
      {step === 1 && (
        <div className="space-y-4 max-w-2xl">
          {ticketTypes.map((tt, i) => (
            <TicketTypeField key={i} tt={tt} idx={i} onChange={(f, v) => updateTicketType(i, f, v)} onRemove={() => removeTicketType(i)} />
          ))}
          <button onClick={addTicketType} className="w-full border border-dashed border-brand-700 rounded-xl py-3 text-brand-400 hover:text-brand-200 hover:border-brand-500 text-sm transition-all">
            + Add another ticket type
          </button>
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={() => setStep(0)} className="flex-1">← Back</Button>
            <Button onClick={() => setStep(2)} className="flex-1">Next: Review →</Button>
          </div>
        </div>
      )}

      {/* Step 3: Review */}
      {step === 2 && (
        <div className="max-w-2xl space-y-5">
          <div className="bg-brand-900 border border-brand-700 rounded-2xl p-6 space-y-4">
            <h2 className="font-heading font-bold text-white text-lg">{details.title}</h2>
            <p className="text-brand-300 text-sm">{details.description}</p>
            <div className="grid grid-cols-2 gap-4 text-sm pt-2 border-t border-brand-800">
              <div><p className="text-brand-500 text-xs">Date</p><p className="text-brand-200">{details.date}</p></div>
              <div><p className="text-brand-500 text-xs">Venue</p><p className="text-brand-200">{details.venue}</p></div>
              <div><p className="text-brand-500 text-xs">Capacity</p><p className="text-brand-200">{details.capacity}</p></div>
              <div><p className="text-brand-500 text-xs">Ticket types</p><p className="text-brand-200">{ticketTypes.length}</p></div>
            </div>
            <div className="border-t border-brand-800 pt-4 space-y-2">
              {ticketTypes.map((tt, i) => (
                <div key={i} className="flex justify-between text-sm">
                  <span className="text-brand-300">{tt.name} ({tt.quantityAvailable} available)</span>
                  <span className="text-brand-200 font-semibold">{parseFloat(tt.price) === 0 ? 'Free' : `₹${tt.price}`}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setStep(1)} className="flex-1">← Back</Button>
            <Button variant="ghost" loading={loading} onClick={() => handleSubmit(false)} className="flex-1">Save as Draft</Button>
            <Button loading={loading} onClick={() => handleSubmit(true)} className="flex-1">Publish Event 🚀</Button>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
