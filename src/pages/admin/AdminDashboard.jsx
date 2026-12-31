import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShoppingBag,
  IndianRupee,
  Users,
  Store,
  Bike,
  Clock,
  RotateCcw,
  ArrowRight,
  Calendar,
  Activity,
  CheckCircle2,
  Star,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import { dataService } from '../../services/dataService';
import { chartData } from '../../services/mockData';
import { formatCurrency, formatNumber } from '../../utils/formatters';

const DATE_RANGES = [
  'Today',
  'Yesterday',
  'Last 7 Days',
  'Last 30 Days',
  'This Month',
  'Custom Date Range',
];

const RANGE_MULTIPLIER = {
  Today: 0.08,
  Yesterday: 0.07,
  'Last 7 Days': 0.35,
  'Last 30 Days': 1,
  'This Month': 0.92,
  'Custom Date Range': 0.65,
};

export default function AdminDashboard() {
  const [dateRange, setDateRange] = useState('Last 30 Days');
  const [customStart, setCustomStart] = useState('2026-12-01');
  const [customEnd, setCustomEnd] = useState('2026-12-22');

  const db = useMemo(() => dataService.getAll(), []);
  const {
    orders = [],
    customers = [],
    restaurants = [],
    deliveryPartners = [],
    refunds = [],
    payments = [],
    auditLogs = [],
  } = db;

  const mult = RANGE_MULTIPLIER[dateRange] ?? 1;
  const totalOrdersScaled = Math.round(4190 * mult);
  const totalRevenueScaled = Math.round(2380000 * mult);

  const pendingOrders = orders.filter((o) =>
    ['Pending', 'Preparing', 'Ready for Pickup'].includes(o.status)
  ).length;
  const pendingRefunds = refunds.filter((r) =>
    ['Pending', 'Forwarded'].includes(r.status)
  ).length;

  const pendingRestaurants = restaurants.filter((r) => r.status === 'Pending' || r.status === 'Documents Requested');
  const pendingPartners = deliveryPartners.filter((p) => p.status === 'Pending');

  const topRestaurants = [...restaurants].sort((a, b) => b.revenue - a.revenue).slice(0, 4);
  const topPartners = [...deliveryPartners].sort((a, b) => b.deliveries - a.deliveries).slice(0, 4);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Dashboard"
        subtitle="Executive overview of Oxro orders, revenue, partners, and pending approvals."
        breadcrumbs={[{ label: 'Admin Portal' }, { label: 'Dashboard' }]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 bg-white border border-borderline rounded-xl px-3 py-2 shadow-sm">
              <Calendar className="w-4 h-4 text-brand shrink-0" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="text-xs font-semibold text-ink bg-transparent focus:outline-none cursor-pointer"
              >
                {DATE_RANGES.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            {dateRange === 'Custom Date Range' && (
              <div className="flex items-center gap-1.5 bg-white border border-borderline rounded-xl px-2.5 py-1.5">
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="text-xs text-ink focus:outline-none"
                />
                <span className="text-xs text-ink-muted">to</span>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="text-xs text-ink focus:outline-none"
                />
              </div>
            )}
          </div>
        }
      />

      {/* 7 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Orders"
          value={formatNumber(totalOrdersScaled)}
          change="+16.4%"
          subtitle={dateRange}
          icon={ShoppingBag}
          accent="blue"
        />
        <StatCard
          title="Total Revenue"
          value={formatCurrency(totalRevenueScaled)}
          change="+18.2%"
          subtitle={dateRange}
          icon={IndianRupee}
          accent="green"
        />
        <StatCard
          title="Total Customers"
          value={formatNumber(customers.length * 142)}
          change="+9.1%"
          subtitle="registered"
          icon={Users}
          accent="navy"
        />
        <StatCard
          title="Total Restaurants"
          value={restaurants.length}
          change="+2"
          subtitle="this month"
          icon={Store}
          accent="purple"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Delivery Partners"
          value={deliveryPartners.length}
          subtitle={`${deliveryPartners.filter((p) => p.availability !== 'Offline').length} active online`}
          icon={Bike}
          accent="blue"
        />
        <StatCard
          title="Pending Orders"
          value={pendingOrders}
          subtitle="awaiting fulfillment"
          icon={Clock}
          accent="amber"
        />
        <StatCard
          title="Pending Refunds"
          value={pendingRefunds}
          subtitle="require decision"
          icon={RotateCcw}
          accent="red"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 card-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-semibold text-ink">Revenue Overview</h3>
              <p className="text-xs text-ink-secondary">Monthly gross revenue vs platform commission</p>
            </div>
            <Link to="/admin/finance" className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1">
              Finance Details <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData.adminRevenue}>
                <defs>
                  <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#1769AA" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#1769AA" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="comFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#15965A" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#15965A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) => formatCurrency(value)}
                  contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="revenue" name="Gross Revenue" stroke="#1769AA" strokeWidth={2.5} fill="url(#revFill)" />
                <Area type="monotone" dataKey="commission" name="Commission" stroke="#15965A" strokeWidth={2} fill="url(#comFill)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 card-surface p-5">
          <div className="mb-3">
            <h3 className="text-base font-semibold text-ink">Orders Analytics</h3>
            <p className="text-xs text-ink-secondary">Distribution by current status</p>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData.ordersByStatus}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={3}
                >
                  {chartData.ordersByStatus.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent Orders + Pending Approvals */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 card-surface overflow-hidden">
          <div className="px-5 py-4 border-b border-borderline flex items-center justify-between">
            <h3 className="text-base font-semibold text-ink">Recent Orders</h3>
            <Link to="/admin/orders" className="text-xs font-semibold text-brand hover:underline inline-flex items-center gap-1">
              Manage Orders <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-ink-secondary">
                <tr>
                  <th className="px-4 py-2.5">Order ID</th>
                  <th className="px-4 py-2.5">Customer</th>
                  <th className="px-4 py-2.5">Restaurant</th>
                  <th className="px-4 py-2.5">Amount</th>
                  <th className="px-4 py-2.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderline">
                {orders.slice(0, 5).map((o) => (
                  <tr key={o.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-xs text-ink">{o.id}</td>
                    <td className="px-4 py-3 text-xs text-ink">{o.customerName}</td>
                    <td className="px-4 py-3 text-xs text-ink-secondary">{o.restaurantName}</td>
                    <td className="px-4 py-3 text-xs font-semibold text-ink">{formatCurrency(o.total)}</td>
                    <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-4 card-surface p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-ink">Pending Approvals</h3>
            <span className="text-xs font-semibold bg-amber-50 text-amber-700 px-2.5 py-0.5 rounded-full border border-amber-200">
              {pendingRestaurants.length + pendingPartners.length + pendingRefunds} Total
            </span>
          </div>
          <div className="space-y-2.5 text-xs">
            {pendingRestaurants.map((r) => (
              <Link
                key={r.id}
                to="/admin/restaurants"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-brand-light/50 border border-borderline transition"
              >
                <div>
                  <p className="font-semibold text-ink">{r.name}</p>
                  <p className="text-ink-secondary">Restaurant KYC • {r.status}</p>
                </div>
                <ArrowRight className="w-4 h-4 text-brand" />
              </Link>
            ))}
            {pendingPartners.map((p) => (
              <Link
                key={p.id}
                to="/admin/delivery-partners"
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-brand-light/50 border border-borderline transition"
              >
                <div>
                  <p className="font-semibold text-ink">{p.name}</p>
                  <p className="text-ink-secondary">Delivery Partner KYC</p>
                </div>
                <ArrowRight className="w-4 h-4 text-brand" />
              </Link>
            ))}
            <Link
              to="/admin/refunds"
              className="flex items-center justify-between p-3 rounded-xl bg-red-50/60 hover:bg-red-50 border border-red-100 transition"
            >
              <div>
                <p className="font-semibold text-ink">{pendingRefunds} Refund Requests</p>
                <p className="text-ink-secondary">Forwarded by Support</p>
              </div>
              <ArrowRight className="w-4 h-4 text-status-danger" />
            </Link>
          </div>
        </div>
      </div>

      {/* Top Restaurants, Partner Performance, Transactions, Activities */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        <div className="card-surface p-5 space-y-3">
          <h3 className="text-base font-semibold text-ink">Top Restaurants</h3>
          <div className="space-y-3">
            {topRestaurants.map((r, i) => (
              <div key={r.id} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="w-6 h-6 rounded-lg bg-navy-50 text-navy font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-ink truncate">{r.name}</p>
                    <p className="text-ink-secondary inline-flex items-center gap-1">
                      <Star className="w-3 h-3 text-amber-400 fill-amber-400" /> {r.rating} • {formatNumber(r.totalOrders)} orders
                    </p>
                  </div>
                </div>
                <span className="font-bold text-ink shrink-0">{formatCurrency(r.revenue)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5 space-y-3">
          <h3 className="text-base font-semibold text-ink">Delivery Partner Performance</h3>
          <div className="space-y-3">
            {topPartners.map((p) => (
              <div key={p.id} className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="font-semibold text-ink">{p.name}</span>
                  <span className="text-ink-secondary">{p.onTimeRate}% on-time • {p.deliveries} trips</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-brand"
                    style={{ width: `${Math.min(100, p.onTimeRate)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card-surface p-5 space-y-3 md:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-semibold text-ink">Recent Transactions</h3>
            <Link to="/admin/payments" className="text-xs font-semibold text-brand hover:underline">
              View All
            </Link>
          </div>
          <div className="space-y-2.5">
            {payments.slice(0, 4).map((t) => (
              <div key={t.id} className="flex items-center justify-between text-xs pb-2 border-b border-borderline last:border-0">
                <div>
                  <p className="font-semibold text-ink">{t.id} • {t.method}</p>
                  <p className="text-ink-secondary">{t.customerName}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-ink">{formatCurrency(t.amount)}</p>
                  <StatusBadge status={t.status} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Audit Activity */}
      <div className="card-surface p-5">
        <div className="flex items-center gap-2 mb-3">
          <Activity className="w-4 h-4 text-brand" />
          <h3 className="text-base font-semibold text-ink">Recent Platform Activities</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
          {auditLogs.slice(0, 4).map((log) => (
            <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-borderline text-xs space-y-1">
              <p className="font-semibold text-ink flex items-start gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-support shrink-0 mt-0.5" />
                {log.action}
              </p>
              <p className="text-ink-secondary">{log.actor} • {log.module}</p>
              <p className="text-[11px] text-ink-muted">{log.timestamp}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
