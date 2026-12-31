import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  MessageSquareText,
  Clock,
  CheckCircle2,
  RotateCcw,
  Ticket,
  AlertOctagon,
  ArrowRight,
  Activity,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { dataService } from '../../services/dataService';
import { chartData } from '../../services/mockData';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function SupportDashboard() {
  const db = useMemo(() => dataService.getAll(), []);
  const { queries = [], refunds = [], tickets = [], escalations = [] } = db;

  const pendingQueries = queries.filter((q) => q.status !== 'Resolved' && q.status !== 'Closed').length;
  const resolvedQueries = queries.filter((q) => q.status === 'Resolved' || q.status === 'Closed').length;
  const pendingRefunds = refunds.filter((r) => r.status === 'Pending' || r.status === 'Forwarded').length;
  const openTickets = tickets.filter((t) => t.status !== 'Resolved' && t.status !== 'Closed').length;
  const activeEscalations = escalations.filter((e) => e.status !== 'Resolved').length;

  const recentActivities = [
    { id: 1, text: 'Ananya Sharma logged Critical ticket TKT-801 (Duplicate UPI)', time: '14 mins ago' },
    { id: 2, text: 'Refund REF-502 forwarded to Admin for approval (₹330)', time: '3 hrs ago' },
    { id: 3, text: 'Rohan Mehta resolved query QRY-405 (GST Invoice)', time: 'Yesterday' },
    { id: 4, text: 'Verification VER-602 forwarded to Admin onboarding', time: 'Yesterday' },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Support Dashboard"
        subtitle="Real-time overview of customer queries, refunds, tickets, and escalations."
        breadcrumbs={[{ label: 'Support Portal' }, { label: 'Dashboard' }]}
        actions={
          <Link
            to="/support/tickets"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-support text-white text-sm font-medium hover:bg-support-hover transition shadow-sm"
          >
            <Ticket className="w-4 h-4" />
            Manage Tickets
          </Link>
        }
      />

      {/* 6 Top Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Queries"
          value={queries.length}
          change="+8%"
          subtitle="vs last wk"
          icon={MessageSquareText}
          accent="green"
        />
        <StatCard
          title="Pending Queries"
          value={pendingQueries}
          change="-4%"
          changeType="down"
          subtitle="need reply"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Resolved Queries"
          value={resolvedQueries}
          change="+12%"
          subtitle="this week"
          icon={CheckCircle2}
          accent="blue"
        />
        <StatCard
          title="Pending Refunds"
          value={pendingRefunds}
          subtitle="track / fwd"
          icon={RotateCcw}
          accent="purple"
        />
        <StatCard
          title="Open Tickets"
          value={openTickets}
          subtitle="active queue"
          icon={Ticket}
          accent="navy"
        />
        <StatCard
          title="Escalated Issues"
          value={activeEscalations}
          subtitle="admin review"
          icon={AlertOctagon}
          accent="red"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-ink">Query Resolution Trend</h3>
              <p className="text-xs text-ink-secondary">Weekly resolved vs pending & escalated queries</p>
            </div>
            <span className="text-xs font-semibold text-support bg-support-light px-2.5 py-1 rounded-full">
              Last 7 Days
            </span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.supportResolution}>
                <defs>
                  <linearGradient id="resolvedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#15965A" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#15965A" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="pendingGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 12,
                    border: '1px solid #E5E7EB',
                    boxShadow: '0 8px 20px rgba(0,0,0,0.06)',
                    fontSize: 12,
                  }}
                />
                <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#15965A" strokeWidth={2.5} fill="url(#resolvedGrad)" />
                <Area type="monotone" dataKey="pending" name="Pending" stroke="#F59E0B" strokeWidth={2} fill="url(#pendingGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 card-surface p-5">
          <div className="mb-4">
            <h3 className="text-base font-semibold text-ink">Customer Complaint Statistics</h3>
            <p className="text-xs text-ink-secondary">Breakdown by issue category</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.complaintCategories} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  dataKey="name"
                  type="category"
                  width={105}
                  tick={{ fontSize: 11, fill: '#172033' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }}
                />
                <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={22}>
                  {chartData.complaintCategories.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Lists Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Customer Queries */}
        <div className="card-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-borderline flex items-center justify-between">
            <h3 className="text-base font-semibold text-ink">Recent Customer Queries</h3>
            <Link to="/support/queries" className="text-xs font-semibold text-support hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-borderline">
            {queries.slice(0, 4).map((q) => (
              <div key={q.id} className="px-5 py-3.5 flex items-start justify-between gap-3 hover:bg-slate-50/80 transition">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">{q.subject}</p>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    {q.id} • {q.customerName} • {q.category}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-1 shrink-0">
                  <StatusBadge status={q.status} />
                  <span className="text-[11px] text-ink-muted">{q.priority}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Pending Refund Requests */}
        <div className="card-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-borderline flex items-center justify-between">
            <h3 className="text-base font-semibold text-ink">Pending Refund Requests</h3>
            <Link to="/support/refunds" className="text-xs font-semibold text-support hover:underline inline-flex items-center gap-1">
              View All <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-borderline">
            {refunds.slice(0, 4).map((r) => (
              <div key={r.id} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-ink truncate">
                    {r.id} • {r.customerName}
                  </p>
                  <p className="text-xs text-ink-secondary truncate mt-0.5">{r.reason}</p>
                </div>
                <div className="text-right shrink-0 space-y-1">
                  <p className="text-sm font-bold text-ink">{formatCurrency(r.amount)}</p>
                  <StatusBadge status={r.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Latest Tickets & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 card-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-borderline flex items-center justify-between">
            <h3 className="text-base font-semibold text-ink">Latest Support Tickets</h3>
            <Link to="/support/tickets" className="text-xs font-semibold text-support hover:underline inline-flex items-center gap-1">
              Open Queue <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-ink-secondary">
                <tr>
                  <th className="px-4 py-2.5">Ticket</th>
                  <th className="px-4 py-2.5">Customer</th>
                  <th className="px-4 py-2.5">Priority</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {tickets.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink text-xs">{t.id}</p>
                      <p className="text-xs text-ink-secondary truncate max-w-[200px]">{t.title}</p>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink">{t.customerName}</td>
                    <td className="px-4 py-3"><StatusBadge status={t.priority} /></td>
                    <td className="px-4 py-3"><StatusBadge status={t.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 card-surface p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-support" />
            <h3 className="text-base font-semibold text-ink">Recent Activities</h3>
          </div>
          <div className="space-y-4">
            {recentActivities.map((act, idx) => (
              <div key={act.id} className="flex gap-3">
                <div className="flex flex-col items-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-support mt-1.5" />
                  {idx < recentActivities.length - 1 && (
                    <span className="w-px flex-1 bg-borderline my-1" />
                  )}
                </div>
                <div className="pb-2">
                  <p className="text-xs font-medium text-ink leading-relaxed">{act.text}</p>
                  <p className="text-[11px] text-ink-muted mt-0.5">{act.time}</p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-[11px] text-ink-muted mt-4 pt-3 border-t border-borderline">
            Synced {formatDateTime(new Date().toISOString())}
          </p>
        </div>
      </div>
    </div>
  );
}
