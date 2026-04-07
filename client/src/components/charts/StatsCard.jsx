export default function StatsCard({ label, value, sub, subUp, icon }) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-3">
        <p className="text-brand-300 text-xs font-medium uppercase tracking-wide">{label}</p>
        {icon && (
          <div className="w-8 h-8 rounded-lg bg-brand-800 flex items-center justify-center text-brand-300">
            {icon}
          </div>
        )}
      </div>
      <p className="text-2xl font-heading font-bold text-white">{value ?? '—'}</p>
      {sub && (
        <p className={`text-xs mt-1 ${subUp === false ? 'text-red-400' : subUp === true ? 'text-green-400' : 'text-brand-400'}`}>
          {sub}
        </p>
      )}
    </div>
  );
}
