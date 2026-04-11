import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import Avatar from '../ui/Avatar';
import { useState } from 'react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  const dashPath = {
    superadmin: '/admin',
    organiser: '/org/dashboard',
    volunteer: '/volunteer/scanner',
    attendee: '/my-tickets',
  }[user?.role] || '/';

  return (
    <nav className="sticky top-0 z-40 bg-brand-950/95 backdrop-blur border-b border-brand-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link to="/" className="font-heading font-extrabold text-xl tracking-widest text-brand-600 hover:text-brand-500 transition-colors">
          SmartStamp
        </Link>

        <div className="hidden md:flex items-center gap-6">
          <Link to="/events" className="text-brand-300 hover:text-white text-sm transition-colors">Browse Events</Link>
          {!user && (
            <>
              <Link to="/login" className="text-brand-300 hover:text-white text-sm transition-colors">Sign In</Link>
              <Link to="/register" className="btn-primary text-sm px-4 py-2">Get Started</Link>
            </>
          )}
          {user && (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(v => !v)}
                className="flex items-center gap-2 hover:bg-brand-900 rounded-lg px-3 py-2 transition-colors"
              >
                <Avatar name={user.displayName} photoUrl={user.photoUrl} size="sm" />
                <span className="text-brand-200 text-sm font-medium">{user.displayName || 'Account'}</span>
                <svg className="w-4 h-4 text-brand-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {menuOpen && (
                <div className="absolute right-0 mt-1 w-48 bg-brand-900 border border-brand-700 rounded-xl shadow-xl py-1 z-50">
                  <Link to={dashPath} onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-brand-200 hover:bg-brand-800 hover:text-white transition-colors">Dashboard</Link>
                  {user.role === 'attendee' && (
                    <Link to="/my-tickets" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-brand-200 hover:bg-brand-800 hover:text-white transition-colors">My Tickets</Link>
                  )}
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="block px-4 py-2 text-sm text-brand-200 hover:bg-brand-800 hover:text-white transition-colors">Profile</Link>
                  <div className="border-t border-brand-800 my-1" />
                  <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-brand-800 transition-colors">Sign Out</button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile menu button */}
        <button className="md:hidden text-brand-300 hover:text-white p-2" onClick={() => setMenuOpen(v => !v)}>
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? 'M6 18L18 6M6 6l12 12' : 'M4 6h16M4 12h16M4 18h16'} />
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-brand-900 bg-brand-950 px-4 py-3 space-y-2">
          <Link to="/events" onClick={() => setMenuOpen(false)} className="block py-2 text-brand-300 text-sm">Browse Events</Link>
          {!user ? (
            <>
              <Link to="/login" onClick={() => setMenuOpen(false)} className="block py-2 text-brand-300 text-sm">Sign In</Link>
              <Link to="/register" onClick={() => setMenuOpen(false)} className="block py-2 text-brand-300 text-sm">Get Started</Link>
            </>
          ) : (
            <>
              <Link to={dashPath} onClick={() => setMenuOpen(false)} className="block py-2 text-brand-300 text-sm">Dashboard</Link>
              <Link to="/profile" onClick={() => setMenuOpen(false)} className="block py-2 text-brand-300 text-sm">Profile</Link>
              <button onClick={handleLogout} className="block py-2 text-red-400 text-sm">Sign Out</button>
            </>
          )}
        </div>
      )}
    </nav>
  );
}
