import { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Spinner from '../../components/ui/Spinner';
import { useEvent } from '../../hooks/useEvents';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { formatINR } from '../../utils/formatCurrency';
import toast from 'react-hot-toast';

export default function RegistrationPage() {
  const { id } = useParams();
  const { state } = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { event, loading } = useEvent(id);
  const [paying, setPaying] = useState(false);

  const ticketType = state?.ticketType;

  const [form, setForm] = useState({
    name: user?.displayName || '',
    email: user?.email || '',
    phone: '',
    college: '',
  });
  const [errors, setErrors] = useState({});

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (!form.phone.match(/^\+?[\d\s\-]{8,15}$/)) e.phone = 'Valid phone required';
    if (!form.college.trim()) e.college = 'College name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handlePay() {
    if (!validate()) return;
    if (!ticketType) { toast.error('No ticket type selected'); return; }
    setPaying(true);
    try {
      const { data } = await api.post('/payments/create-order', {
        eventId: id,
        ticketTypeId: ticketType.id,
        quantity: 1,
      });

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency || 'INR',
        name: 'SmartStamp',
        description: `${data.eventTitle} — ${data.ticketTypeName}`,
        order_id: data.orderId,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        theme: { color: '#d00000' },
        modal: { ondismiss: () => setPaying(false) },
        handler: async (response) => {
          try {
            await api.post('/payments/verify', {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              eventId: id,
              ticketTypeId: ticketType.id,
              attendeeDetails: form,
            });
            toast.success('Payment successful!');
            navigate('/ticket-success', { state: { eventTitle: data.eventTitle, ticketTypeName: data.ticketTypeName, amount: ticketType.price } });
          } catch (err) {
            toast.error(err.response?.data?.error || 'Payment verification failed');
            setPaying(false);
          }
        },
      };

      if (!window.Razorpay) { toast.error('Razorpay not loaded. Check your internet connection.'); setPaying(false); return; }
      const rzp = new window.Razorpay(options);
      rzp.on('payment.failed', () => { toast.error('Payment failed. Please try again.'); setPaying(false); });
      rzp.open();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Could not initiate payment');
      setPaying(false);
    }
  }

  if (loading) return <div className="min-h-screen bg-brand-950"><Navbar /><div className="py-32"><Spinner size="lg" /></div></div>;
  if (!ticketType) return (
    <div className="min-h-screen bg-brand-950"><Navbar />
      <div className="text-center py-32">
        <p className="text-brand-400">No ticket selected. <a href={`/events/${id}`} className="text-brand-300 underline">Go back</a></p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-brand-950">
      <Navbar />
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="mb-6">
          <h1 className="page-title text-2xl">Complete Registration</h1>
          <p className="page-sub">{event?.title}</p>
        </div>

        {/* Ticket summary */}
        <div className="bg-brand-900 border border-brand-700 rounded-xl p-4 mb-6 flex items-center justify-between">
          <div>
            <p className="text-white font-semibold text-sm">{ticketType.name}</p>
            <p className="text-brand-400 text-xs">{event?.venue} · {event?.date ? new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : ''}</p>
          </div>
          <span className="text-brand-200 font-bold text-lg">
            {ticketType.price === 0 ? 'Free' : formatINR(ticketType.price)}
          </span>
        </div>

        {/* Form */}
        <div className="bg-brand-900 border border-brand-800 rounded-2xl p-6 space-y-4">
          <h2 className="font-heading font-semibold text-white text-base">Your details</h2>
          <Input label="Full name" placeholder="Naeshby Chifumbe" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} error={errors.name} />
          <Input label="Email" type="email" placeholder="you@example.com" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} error={errors.email} />
          <Input label="Phone number" type="tel" placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} error={errors.phone} />
          <Input label="College / Organisation" placeholder="CT University" value={form.college} onChange={e => setForm(p => ({ ...p, college: e.target.value }))} error={errors.college} />

          <div className="border-t border-brand-800 pt-4">
            <div className="flex justify-between text-sm mb-5">
              <span className="text-brand-400">Amount to pay</span>
              <span className="text-white font-bold text-xl">
                {ticketType.price === 0 ? 'Free' : formatINR(ticketType.price)}
              </span>
            </div>
            <Button onClick={handlePay} loading={paying} className="w-full text-base py-3">
              {ticketType.price === 0 ? 'Register Free' : `Pay ${formatINR(ticketType.price)} with Razorpay`}
            </Button>
            <div className="flex items-center justify-center gap-2 mt-3">
              <svg className="w-3 h-3 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
              </svg>
              <span className="text-brand-600 text-xs">Secured by Razorpay · Test mode</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
