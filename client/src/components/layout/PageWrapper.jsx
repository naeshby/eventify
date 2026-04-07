import Sidebar from './Sidebar';

export function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-brand-950">
      <Sidebar />
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-6xl mx-auto px-6 py-8">{children}</div>
      </main>
    </div>
  );
}

export function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-brand-950">
      {children}
    </div>
  );
}
