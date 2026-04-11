import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerWithEmail } from '../../services/auth';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { setToken } from '../../services/api';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({ displayName: '', email: '', password: '', confirmPassword: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();

  function validate() {
    const e = {};
    if (!form.displayName.trim()) e.displayName = 'Name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (form.password.length < 6) e.password = 'Minimum 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const idToken = await registerWithEmail(form.email, form.password);
      const res = await api.post('/auth/register', { idToken, displayName: form.displayName });
      const { token, user } = res.data;
      setToken(token);
      await loginSuccess(token, user);
      toast.success('Account created!');
      navigate('/events');
    } catch (err) {
      const msg = err.response?.data?.error || err.message;
      if (msg.includes('email-already-in-use')) toast.error('Email already registered. Please sign in.');
      else toast.error('Registration failed. Please try again.');
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-brand-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading font-extrabold text-2xl tracking-widest text-brand-600">SMARTSTAMP</Link>
          <h1 className="text-white font-heading font-bold text-2xl mt-4">Create your account</h1>
          <p className="text-brand-400 text-sm mt-1">Join thousands of students on SmartStamp</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-brand-900 border border-brand-800 rounded-2xl p-6 space-y-4">
          <Input label="Full name" placeholder="Naeshby Chifumbe" value={form.displayName}
            onChange={e => setForm(p => ({ ...p, displayName: e.target.value }))} error={errors.displayName} />
          <Input label="Email" type="email" placeholder="you@example.com" value={form.email}
            onChange={e => setForm(p => ({ ...p, email: e.target.value }))} error={errors.email} />
          <Input label="Password" type="password" placeholder="Min. 6 characters" value={form.password}
            onChange={e => setForm(p => ({ ...p, password: e.target.value }))} error={errors.password} />
          <Input label="Confirm password" type="password" placeholder="Repeat password" value={form.confirmPassword}
            onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))} error={errors.confirmPassword} />
          <Button type="submit" loading={loading} className="w-full py-3 mt-2">Create Account</Button>
          <p className="text-brand-500 text-xs text-center">
            By signing up you agree to our terms of service and privacy policy.
          </p>
        </form>

        <p className="text-center text-brand-500 text-sm mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-300 hover:text-white font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
