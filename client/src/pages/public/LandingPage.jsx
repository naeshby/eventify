import { Link } from 'react-router-dom';
import Navbar from '../../components/layout/Navbar';

const features = [
  { icon: '📝', title: 'Online Registration', desc: 'Fully automated multi-step registration forms for any event type.' },
  { icon: '🎟', title: 'Instant QR Tickets', desc: 'Unique QR-coded tickets generated and emailed instantly on payment.' },
  { icon: '💳', title: 'Razorpay Payments', desc: 'Secure payment gateway supporting cards, UPI, netbanking and wallets.' },
  { icon: '📊', title: 'Live Analytics', desc: 'Real-time revenue, registration and check-in dashboards for organisers.' },
  { icon: '🏫', title: 'Multi-College SaaS', desc: 'Any college can onboard in minutes with full data isolation.' },
  { icon: '📷', title: 'Volunteer Scanner', desc: 'Mobile QR scanner for volunteers — fast, offline-capable check-ins.' },
];

const stats = [
  { value: '10,000+', label: 'Registrations processed' },
  { value: '500+', label: 'Events hosted' },
  { value: '50+', label: 'Colleges onboarded' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-brand-950">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden px-4 pt-20 pb-28 text-center">
        <div className="absolute inset-0 bg-gradient-to-b from-brand-900/30 to-transparent pointer-events-none" />
        <div className="relative max-w-3xl mx-auto">
          <span className="inline-block bg-brand-900 border border-brand-700 text-brand-300 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 tracking-wide">
            Multi-College Event Platform
          </span>
          <h1 className="font-heading font-extrabold text-5xl sm:text-6xl text-white leading-tight mb-6">
            Register.{' '}
            <span className="text-brand-600">Pay.</span>
            <br />Attend.
          </h1>
          <p className="text-brand-300 text-lg sm:text-xl max-w-xl mx-auto mb-10 leading-relaxed">
            SmartStamp automates college event management end-to-end — from registration and payments to QR ticketing and check-ins.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/events" className="btn-primary text-base px-8 py-3 w-full sm:w-auto">
              Browse Events
            </Link>
            <Link to="/register" className="btn-secondary text-base px-8 py-3 w-full sm:w-auto">
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-brand-800 bg-brand-900/40">
        <div className="max-w-4xl mx-auto px-4 py-10 grid grid-cols-3 gap-6 text-center">
          {stats.map(s => (
            <div key={s.label}>
              <p className="font-heading font-extrabold text-3xl text-brand-600">{s.value}</p>
              <p className="text-brand-400 text-sm mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="font-heading font-bold text-3xl text-white text-center mb-3">Everything you need</h2>
        <p className="text-brand-400 text-center mb-12">One platform to manage the full event lifecycle</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(f => (
            <div key={f.title} className="bg-brand-900 border border-brand-800 hover:border-brand-700 rounded-xl p-6 transition-all">
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-heading font-bold text-white text-base mb-2">{f.title}</h3>
              <p className="text-brand-400 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-brand-900 to-brand-800 border-t border-b border-brand-700">
        <div className="max-w-2xl mx-auto px-4 py-16 text-center">
          <h2 className="font-heading font-bold text-3xl text-white mb-4">Ready to go digital?</h2>
          <p className="text-brand-300 mb-8">Join 50+ colleges already running smarter events with SmartStamp.</p>
          <Link to="/register" className="btn-primary text-base px-10 py-3 inline-flex">Get started free</Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-brand-900 px-4 py-8 text-center text-brand-600 text-xs">
        © {new Date().getFullYear()} SmartStamp. Built with React, Node.js, Firebase & Razorpay.
      </footer>
    </div>
  );
}
