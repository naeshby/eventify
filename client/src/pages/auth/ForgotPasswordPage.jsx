import { useState } from 'react';
import { Link } from 'react-router-dom';
import { resetPassword } from '../../services/auth';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import toast from 'react-hot-toast';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!email) { toast.error('Enter your email'); return; }
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
      toast.success('Reset email sent!');
    } catch {
      toast.error('Failed to send reset email. Check the address.');
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-brand-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading font-extrabold text-2xl tracking-widest text-brand-600">SMARTSTAMP</Link>
          <h1 className="text-white font-heading font-bold text-2xl mt-4">Reset password</h1>
          <p className="text-brand-400 text-sm mt-1">We'll send a reset link to your email</p>
        </div>

        {sent ? (
          <div className="bg-green-900/30 border border-green-700 rounded-2xl p-6 text-center">
            <div className="text-4xl mb-3">📧</div>
            <h2 className="text-white font-semibold mb-2">Check your inbox</h2>
            <p className="text-brand-300 text-sm">A password reset link has been sent to <strong>{email}</strong></p>
            <Link to="/login" className="btn-primary mt-5 inline-flex px-6">Back to Sign In</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="bg-brand-900 border border-brand-800 rounded-2xl p-6 space-y-4">
            <Input label="Email address" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
            <Button type="submit" loading={loading} className="w-full py-3">Send Reset Link</Button>
          </form>
        )}

        <p className="text-center text-brand-500 text-sm mt-6">
          Remember your password? <Link to="/login" className="text-brand-300 hover:text-white">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
