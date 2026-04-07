export default function Badge({ status }) {
  const map = {
    live: 'badge-live',
    published: 'badge-live',
    upcoming: 'badge-upcoming',
    draft: 'badge-draft',
    closed: 'badge-closed',
    paid: 'badge-live',
    pending: 'badge-draft',
    failed: 'inline-flex items-center gap-1 bg-red-900/40 text-red-400 border border-red-700/40 text-xs font-medium px-2.5 py-1 rounded-full',
  };
  const labels = {
    live: 'Live', published: 'Live', upcoming: 'Upcoming', draft: 'Draft',
    closed: 'Closed', paid: 'Paid', pending: 'Pending', failed: 'Failed',
  };
  const dots = { live: true, published: true, paid: true };

  return (
    <span className={map[status] || 'badge-closed'}>
      {dots[status] && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {labels[status] || status}
    </span>
  );
}
