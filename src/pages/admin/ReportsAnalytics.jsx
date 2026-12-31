import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { FileSpreadsheet, FileText } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import PageHeader from '../../components/common/PageHeader';
import Button from '../../components/common/Button';
import DataTable from '../../components/common/DataTable';
import { dataService } from '../../services/dataService';
import { chartData } from '../../services/mockData';
import { exportToExcel, exportToPDF, formatCurrency } from '../../utils/formatters';

const REPORT_TYPES = [
  { id: 'sales', label: 'Sales & Revenue' },
  { id: 'orders', label: 'Orders Report' },
  { id: 'customers', label: 'Customers Report' },
  { id: 'restaurants', label: 'Restaurants Report' },
  { id: 'partners', label: 'Delivery Partners' },
  { id: 'cancellations', label: 'Cancellations' },
];

export default function ReportsAnalytics() {
  const [reportType, setReportType] = useState('sales');
  const db = useMemo(() => dataService.getAll(), []);

  const config = useMemo(() => {
    switch (reportType) {
      case 'orders':
        return {
          title: 'Orders Report',
          columns: [
            { key: 'id', label: 'Order ID', sortable: true },
            { key: 'customerName', label: 'Customer', sortable: true },
            { key: 'restaurantName', label: 'Restaurant' },
            { key: 'total', label: 'Total', sortable: true, render: (r) => formatCurrency(r.total) },
            { key: 'status', label: 'Status' },
          ],
          rows: db.orders,
        };
      case 'customers':
        return {
          title: 'Customers Report',
          columns: [
            { key: 'id', label: 'Customer ID', sortable: true },
            { key: 'name', label: 'Name', sortable: true },
            { key: 'city', label: 'City' },
            { key: 'totalOrders', label: 'Orders', sortable: true },
            { key: 'totalSpent', label: 'Total Spent', sortable: true, render: (r) => formatCurrency(r.totalSpent) },
          ],
          rows: db.customers,
        };
      case 'restaurants':
        return {
          title: 'Restaurants Report',
          columns: [
            { key: 'id', label: 'ID', sortable: true },
            { key: 'name', label: 'Restaurant', sortable: true },
            { key: 'city', label: 'City' },
            { key: 'totalOrders', label: 'Orders', sortable: true },
            { key: 'revenue', label: 'Revenue', sortable: true, render: (r) => formatCurrency(r.revenue) },
          ],
          rows: db.restaurants,
        };
      case 'partners':
        return {
          title: 'Delivery Partner Report',
          columns: [
            { key: 'id', label: 'Partner ID', sortable: true },
            { key: 'name', label: 'Name', sortable: true },
            { key: 'city', label: 'City' },
            { key: 'deliveries', label: 'Trips', sortable: true },
            { key: 'earnings', label: 'Earnings', sortable: true, render: (r) => formatCurrency(r.earnings) },
          ],
          rows: db.deliveryPartners,
        };
      case 'cancellations':
        return {
          title: 'Cancellation Report',
          columns: [
            { key: 'id', label: 'Order ID' },
            { key: 'customerName', label: 'Customer' },
            { key: 'restaurantName', label: 'Restaurant' },
            { key: 'total', label: 'Amount', render: (r) => formatCurrency(r.total) },
            { key: 'complaint', label: 'Reason' },
          ],
          rows: db.orders.filter((o) => o.status === 'Cancelled' || o.complaint),
        };
      default:
        return {
          title: 'Sales & Revenue Report',
          columns: [
            { key: 'month', label: 'Month', sortable: true },
            { key: 'orders', label: 'Orders', sortable: true },
            { key: 'revenue', label: 'Revenue', sortable: true, render: (r) => formatCurrency(r.revenue) },
            { key: 'commission', label: 'Commission', sortable: true, render: (r) => formatCurrency(r.commission) },
            { key: 'expenses', label: 'Expenses', sortable: true, render: (r) => formatCurrency(r.expenses) },
          ],
          rows: chartData.adminRevenue.map((r, i) => ({ id: i, ...r })),
        };
    }
  }, [reportType, db]);

  const handleExcel = () => {
    exportToExcel(config.rows, `oxro-${reportType}-report`, config.title.slice(0, 30));
    toast.success(`${config.title} exported as Excel (.xlsx)!`);
  };

  const handlePDF = () => {
    exportToPDF(
      `Oxro — ${config.title}`,
      config.columns.map((c) => ({ key: c.key, label: c.label })),
      config.rows,
      `oxro-${reportType}-report`
    );
    toast.success(`${config.title} exported as PDF!`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Generate operational, financial, and partner reports with one-click Excel and PDF exports."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Reports & Analytics' }]}
        actions={
          <>
            <Button variant="support" icon={FileSpreadsheet} onClick={handleExcel}>
              Export Excel
            </Button>
            <Button variant="navy" icon={FileText} onClick={handlePDF}>
              Export PDF
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap gap-2">
        {REPORT_TYPES.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setReportType(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
              reportType === t.id
                ? 'bg-navy text-white border-navy shadow-sm'
                : 'bg-white text-ink-secondary border-borderline hover:bg-slate-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="card-surface p-5">
        <h3 className="text-base font-semibold text-ink mb-1">Monthly Order Growth</h3>
        <p className="text-xs text-ink-secondary mb-4">Comparative order volume across H2 2026</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData.adminRevenue}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
              <Bar dataKey="orders" name="Orders" fill="#1769AA" radius={[8, 8, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-borderline flex items-center justify-between">
          <h3 className="text-base font-semibold text-ink">{config.title}</h3>
          <span className="text-xs text-ink-secondary">{config.rows.length} rows</span>
        </div>
        <DataTable columns={config.columns} data={config.rows} pageSize={8} />
      </div>
    </div>
  );
}
