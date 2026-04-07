import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { formatShortDate } from '../../utils/dateHelpers';

const COLORS = ['#d00000', '#f48c06', '#faa307', '#ffba08', '#e85d04', '#dc2f02'];

const tooltipStyle = {
  backgroundColor: '#370617',
  border: '1px solid #6a040f',
  borderRadius: '8px',
  color: '#fff',
  fontSize: '12px',
};

export function RegistrationsChart({ data = [] }) {
  const formatted = data.map(d => ({ ...d, label: formatShortDate(d.date) }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={formatted} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#370617" />
        <XAxis dataKey="label" tick={{ fill: '#faa307', fontSize: 10 }} tickLine={false} axisLine={false} />
        <YAxis tick={{ fill: '#faa307', fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} />
        <Line type="monotone" dataKey="registrations" stroke="#d00000" strokeWidth={2} dot={false} name="Registrations" />
        <Line type="monotone" dataKey="checkedIn" stroke="#f48c06" strokeWidth={2} dot={false} name="Check-ins" strokeDasharray="4 2" />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function RevenueChart({ data = [] }) {
  if (!data.length) return <div className="h-[220px] flex items-center justify-center text-brand-500 text-sm">No data yet</div>;
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="revenue" nameKey="eventTitle">
          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
        </Pie>
        <Tooltip contentStyle={tooltipStyle} formatter={(v) => `₹${v.toLocaleString('en-IN')}`} />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value) => <span style={{ color: '#faa307', fontSize: 11 }}>{value}</span>}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
