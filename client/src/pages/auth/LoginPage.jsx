import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { setToken } from '../../services/api';
import {
  loginWithEmail, loginWithGoogle,
  setupRecaptcha, sendOTP, verifyOTP,
} from '../../services/auth';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import toast from 'react-hot-toast';

const TABS = ['Email', 'Google', 'Phone'];

export default function LoginPage() {
  const [tab, setTab] = useState('Email');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const { loginSuccess } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  async function afterLogin(idToken) {
    const res = await api.post('/auth/login', { idToken });
    const { token, user } = res.data;
    setToken(token);
    await loginSuccess(token, user);
    toast.success('Welcome back!');
    const dest = user.role === 'organiser' || user.role === 'admin' ? '/org/dashboard'
      : user.role === 'superadmin' ? '/admin'
      : user.role === 'volunteer' ? '/volunteer/scanner'
      : from;
    navigate(dest, { replace: true });
  }

  async function handleEmail(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const idToken = await loginWithEmail(email, password);
      await afterLogin(idToken);
    } catch (err) {
      toast.error(err.message?.includes('user-not-found') || err.message?.includes('wrong-password')
        ? 'Invalid email or password' : 'Login failed. Please try again.');
    } finally { setLoading(false); }
  }

  async function handleGoogle() {
    setLoading(true);
    try {
      const idToken = await loginWithGoogle();
      const res = await api.post('/auth/google', { idToken });
      const { token, user } = res.data;
      setToken(token);
      await loginSuccess(token, user);
      toast.success('Signed in with Google!');
      const dest = user.role === 'organiser' || user.role === 'admin' ? '/org/dashboard'
        : user.role === 'superadmin' ? '/admin'
        : user.role === 'volunteer' ? '/volunteer/scanner' : from;
      navigate(dest, { replace: true });
    } catch (err) {
      toast.error('Google sign-in failed');
    } finally { setLoading(false); }
  }

  async function handleSendOTP() {
    if (!phone) { toast.error('Enter a phone number'); return; }
    setLoading(true);
    try {
      setupRecaptcha('recaptcha-container');
      await sendOTP(phone);
      setOtpSent(true);
      toast.success('OTP sent!');
    } catch (err) {
      toast.error('Failed to send OTP. Check the number and try again.');
    } finally { setLoading(false); }
  }

  async function handleVerifyOTP() {
    if (!otp) { toast.error('Enter the OTP'); return; }
    setLoading(true);
    try {
      const idToken = await verifyOTP(otp);
      const res = await api.post('/auth/phone-verify', { idToken });
      const { token, user } = res.data;
      setToken(token);
      await loginSuccess(token, user);
      toast.success('Phone verified!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error('Invalid OTP. Please try again.');
    } finally { setLoading(false); }
  }

  return (
    <div className="min-h-screen bg-brand-950 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="font-heading font-extrabold text-2xl tracking-widest text-brand-600">SMARTSTAMP</Link>
          <h1 className="text-white font-heading font-bold text-2xl mt-4">Sign in</h1>
          <p className="text-brand-400 text-sm mt-1">Welcome back to SmartStamp</p>
        </div>

        <div className="bg-brand-900 border border-brand-800 rounded-2xl overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-brand-800">
            {TABS.map(t => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`flex-1 py-3.5 text-sm font-semibold transition-colors ${
                  tab === t ? 'text-brand-300 border-b-2 border-brand-500 bg-brand-800' : 'text-brand-500 hover:text-brand-300'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="p-6">
            {tab === 'Email' && (
              <form onSubmit={handleEmail} className="space-y-4">
                <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                <Input label="Password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required />
                <div className="text-right">
                  <Link to="/forgot-password" className="text-xs text-brand-400 hover:text-brand-200">Forgot password?</Link>
                </div>
                <Button type="submit" loading={loading} className="w-full py-3">Sign In</Button>
              </form>
            )}

            {tab === 'Google' && (
              <div className="space-y-4">
                <p className="text-brand-400 text-sm text-center">Sign in with your Google account</p>
                <Button onClick={handleGoogle} loading={loading} className="w-full py-3 gap-3">
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z"/>
                    <path fill="#34A853" d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.823l-4.04 3.067A11.965 11.965 0 0 0 12 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987Z"/>
                    <path fill="#4A90D9" d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z"/>
                    <path fill="#FBBC05" d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z"/>
                  </svg>
                  Continue with Google
                </Button>
              </div>
            )}

            {tab === 'Phone' && (
              <div className="space-y-4">
                <Input
                  label="Phone number (with country code)"
                  type="tel"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  disabled={otpSent}
                />
                {!otpSent ? (
                  <Button onClick={handleSendOTP} loading={loading} className="w-full py-3">Send OTP</Button>
                ) : (
                  <>
                    <Input label="Enter OTP" type="text" placeholder="123456" value={otp} onChange={e => setOtp(e.target.value)} maxLength={6} />
                    <Button onClick={handleVerifyOTP} loading={loading} className="w-full py-3">Verify OTP</Button>
                    <button onClick={() => setOtpSent(false)} className="w-full text-brand-500 text-xs hover:text-brand-300 transition-colors">Change number</button>
                  </>
                )}
                <div id="recaptcha-container" />
              </div>
            )}
          </div>
        </div>

        <p className="text-center text-brand-500 text-sm mt-6">
          Don't have an account?{' '}
          <Link to="/register" className="text-brand-300 hover:text-white font-medium">Create one</Link>
        </p>
      </div>
    </div>
  );
}
