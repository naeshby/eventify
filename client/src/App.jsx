import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { TenantProvider } from './contexts/TenantContext';
import { PageLoader } from './components/ui/Spinner';

// Public pages
import LandingPage from './pages/public/LandingPage';
import EventListingPage from './pages/public/EventListingPage';
import EventDetailPage from './pages/public/EventDetailPage';
import RegistrationPage from './pages/public/RegistrationPage';
import TicketSuccessPage from './pages/public/TicketSuccessPage';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Attendee pages
import MyTicketsPage from './pages/attendee/MyTicketsPage';
import ProfilePage from './pages/attendee/ProfilePage';

// Organiser pages
import OrgDashboardPage from './pages/organiser/OrgDashboardPage';
import EventsManagerPage from './pages/organiser/EventsManagerPage';
import CreateEventPage from './pages/organiser/CreateEventPage';
import EditEventPage from './pages/organiser/EditEventPage';
import AttendeesPage from './pages/organiser/AttendeesPage';

// Volunteer pages
import ScannerPage from './pages/volunteer/ScannerPage';

// Admin pages
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import TenantsPage from './pages/admin/TenantsPage';
import UsersPage from './pages/admin/UsersPage';

// Route guards
function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}

function RequireRole({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function GuestOnly({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (user) {
    const dest = user.role === 'organiser' || user.role === 'admin' ? '/org/dashboard'
      : user.role === 'superadmin' ? '/admin'
      : user.role === 'volunteer' ? '/volunteer/scanner'
      : '/my-tickets';
    return <Navigate to={dest} replace />;
  }
  return children;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/events" element={<EventListingPage />} />
      <Route path="/events/:id" element={<EventDetailPage />} />
      <Route path="/register/:id" element={<RequireAuth><RegistrationPage /></RequireAuth>} />
      <Route path="/ticket-success" element={<RequireAuth><TicketSuccessPage /></RequireAuth>} />

      {/* Auth — guest only */}
      <Route path="/login" element={<GuestOnly><LoginPage /></GuestOnly>} />
      <Route path="/register" element={<GuestOnly><RegisterPage /></GuestOnly>} />
      <Route path="/forgot-password" element={<GuestOnly><ForgotPasswordPage /></GuestOnly>} />

      {/* Attendee */}
      <Route path="/my-tickets" element={<RequireAuth><MyTicketsPage /></RequireAuth>} />
      <Route path="/profile" element={<RequireAuth><ProfilePage /></RequireAuth>} />

      {/* Organiser */}
      <Route path="/org/dashboard" element={
        <RequireRole roles={['organiser', 'admin', 'superadmin']}>
          <OrgDashboardPage />
        </RequireRole>
      } />
      <Route path="/org/events" element={
        <RequireRole roles={['organiser', 'admin', 'superadmin']}>
          <EventsManagerPage />
        </RequireRole>
      } />
      <Route path="/org/events/create" element={
        <RequireRole roles={['organiser', 'admin', 'superadmin']}>
          <CreateEventPage />
        </RequireRole>
      } />
      <Route path="/org/events/:id/edit" element={
        <RequireRole roles={['organiser', 'admin', 'superadmin']}>
          <EditEventPage />
        </RequireRole>
      } />
      <Route path="/org/attendees" element={
        <RequireRole roles={['organiser', 'admin', 'superadmin']}>
          <AttendeesPage />
        </RequireRole>
      } />

      {/* Volunteer */}
      <Route path="/volunteer/scanner" element={
        <RequireRole roles={['volunteer', 'organiser', 'admin', 'superadmin']}>
          <ScannerPage />
        </RequireRole>
      } />

      {/* Super Admin */}
      <Route path="/admin" element={
        <RequireRole roles={['superadmin']}>
          <AdminDashboardPage />
        </RequireRole>
      } />
      <Route path="/admin/tenants" element={
        <RequireRole roles={['superadmin']}>
          <TenantsPage />
        </RequireRole>
      } />
      <Route path="/admin/users" element={
        <RequireRole roles={['superadmin']}>
          <UsersPage />
        </RequireRole>
      } />

      {/* 404 */}
      <Route path="*" element={
        <div className="min-h-screen bg-brand-950 flex items-center justify-center text-center px-4">
          <div>
            <p className="text-brand-600 text-8xl font-heading font-extrabold mb-4">404</p>
            <p className="text-brand-300 text-xl mb-6">Page not found</p>
            <a href="/" className="btn-primary px-6 py-3">Go Home</a>
          </div>
        </div>
      } />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <TenantProvider>
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              style: { background: '#370617', color: '#fff', border: '1px solid #6a040f' },
              success: { iconTheme: { primary: '#22c55e', secondary: '#fff' } },
              error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
            }}
          />
        </TenantProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
