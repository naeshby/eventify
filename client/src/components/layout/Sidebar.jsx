import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const orgLinks = [
  { to: '/org/dashboard', label: 'Dashboard', icon: '▦' },
  { to: '/org/events', label: 'My Events', icon: '📅' },
  { to: '/org/attendees', label: 'Attendees', icon: '👥' },
];

const adminLinks = [
  { to: '/admin', label: 'Overview', icon: '▦' },
  { to: '/admin/tenants', label: 'Colleges', icon: '🏫' },
  { to: '/admin/users', label: 'Users', icon: '👥' },
];

const volunteerLinks = [
  { to: '/volunteer/scanner', label: 'QR Scanner', icon: '📷' },
];

const attendeeLinks = [
  { to: '/my-tickets', label: 'My Tickets', icon: '🎟' },
  { to: '/events', label: 'Browse Events', icon: '🔍' },
  { to: '/profile', label: 'Profile', icon: '👤' },
];

const roleLinks = {
  organiser: orgLinks,
  admin: orgLinks,
  superadmin: adminLinks,
  volunteer: volunteerLinks,
  attendee: attendeeLinks,
};

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = roleLinks[user?.role] || attendeeLinks;

  return (
    <aside className="w-60 min-h-screen bg-brand-900 border-r border-brand-800 flex flex-col">
      <div className="px-5 py-5 border-b border-brand-800">
        <span className="font-heading font-extrabold text-lg tracking-widest text-brand-600">SmartStamp</span>
        <p className="text-brand-500 text-xs mt-0.5 capitalize">{user?.role} portal</p>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {links.map(link => (
          <NavLink
            key={link.to}
            to={link.to}
            end
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-brand-800 text-brand-100 border-l-2 border-brand-500'
                  : 'text-brand-400 hover:bg-brand-800 hover:text-brand-200'
              }`
            }
          >
            <span className="text-base">{link.icon}</span>
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 py-4 border-t border-brand-800">
        <div className="px-3 py-2 mb-2">
          <p className="text-white text-sm font-medium truncate">{user?.displayName || 'User'}</p>
          <p className="text-brand-500 text-xs truncate">{user?.email}</p>
        </div>
        <button
          onClick={async () => { await logout(); navigate('/'); }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-red-400 hover:bg-red-900/20 transition-all"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          Sign Out
        </button>
      </div>
    </aside>
  );
}
