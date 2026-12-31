import { IndianRupee, Store, Percent, Truck, TrendingDown, TrendingUp } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
} from 'recharts';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import { chartData } from '../../services/mockData';
import { formatCurrency } from '../../utils/formatters';

export default function FinanceManagement() {
  const totalRevenue = chartData.adminRevenue.reduce((s, m) => s + m.revenue, 0);
  const totalCommission = chartData.adminRevenue.reduce((s, m) => s + m.commission, 0);
  const totalExpenses = chartData.adminRevenue.reduce((s, m) => s + m.expenses, 0);
  const deliveryCharges = Math.round(totalRevenue * 0.065);
  const restaurantRevenue = totalRevenue - totalCommission - deliveryCharges;
  const netProfit = totalCommission + deliveryCharges - totalExpenses;

  const pnlRows = chartData.adminRevenue.map((m) => {
    const deliv = Math.round(m.revenue * 0.065);
    const profit = m.commission + deliv - m.expenses;
    return { ...m, delivery: deliv, profit };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance Management"
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Finance' }]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Total Revenue (H2)" value={formatCurrency(totalRevenue)} change="+18.2%" subtitle="gross GMV" icon={IndianRupee} accent="navy" />
        <StatCard title="Restaurant Revenue" value={formatCurrency(restaurantRevenue)} subtitle="partner share" icon={Store} accent="blue" />
        <StatCard title="Platform Commission" value={formatCurrency(totalCommission)} change="+16.8%" subtitle="avg 18%" icon={Percent} accent="green" />
        <StatCard title="Delivery Charges" value={formatCurrency(deliveryCharges)} subtitle="collected fees" icon={Truck} accent="purple" />
        <StatCard title="Operating Expenses" value={formatCurrency(totalExpenses)} subtitle="ops & promos" icon={TrendingDown} accent="amber" />
        <StatCard title="Net Profit" value={formatCurrency(netProfit)} change="+21.4%" subtitle="after expenses" icon={TrendingUp} accent="green" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 card-surface p-5">
          <h3 className="text-base font-semibold text-ink mb-1">Revenue vs Expenses</h3>
          <p className="text-xs text-ink-secondary mb-4">6-month financial comparison</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pnlRows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="commission" name="Commission" fill="#1769AA" radius={[6, 6, 0, 0]} />
                <Bar dataKey="delivery" name="Delivery Fees" fill="#15965A" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expenses" name="Expenses" fill="#F59E0B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-5 card-surface p-5">
          <h3 className="text-base font-semibold text-ink mb-1">Net Profit Trend</h3>
          <p className="text-xs text-ink-secondary mb-4">Monthly operating surplus</p>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={pnlRows}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis
                  tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`}
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip formatter={(v) => formatCurrency(v)} contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Line type="monotone" dataKey="profit" name="Net Profit" stroke="#15965A" strokeWidth={3} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Profit & Loss Summary Table */}
      <div className="card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-borderline">
          <h3 className="text-base font-semibold text-ink">Profit & Loss Statement (Monthly)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-ink-secondary border-b border-borderline">
              <tr>
                <th className="px-4 py-3">Month</th>
                <th className="px-4 py-3">Gross Revenue</th>
                <th className="px-4 py-3">Commission Earned</th>
                <th className="px-4 py-3">Delivery Charges</th>
                <th className="px-4 py-3">Expenses</th>
                <th className="px-4 py-3">Net Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderline">
              {pnlRows.map((row) => (
                <tr key={row.month} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-ink">{row.month} 2026</td>
                  <td className="px-4 py-3">{formatCurrency(row.revenue)}</td>
                  <td className="px-4 py-3 text-brand font-medium">{formatCurrency(row.commission)}</td>
                  <td className="px-4 py-3">{formatCurrency(row.delivery)}</td>
                  <td className="px-4 py-3 text-status-warning font-medium">{formatCurrency(row.expenses)}</td>
                  <td className="px-4 py-3 text-status-success font-bold">{formatCurrency(row.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
