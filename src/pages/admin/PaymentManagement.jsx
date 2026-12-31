import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Download, CheckCircle2, Clock, XCircle, CreditCard } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import { dataService } from '../../services/dataService';
import { exportToExcel, formatCurrency, formatDateTime } from '../../utils/formatters';

export default function PaymentManagement() {
  const [payments, setPayments] = useState(() => dataService.getCollection('payments'));
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return payments.filter((p) => {
      const mSearch =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.orderId.toLowerCase().includes(q) ||
        p.customerName.toLowerCase().includes(q);
      const mMethod = methodFilter === 'All' || p.method === methodFilter;
      const mStatus = statusFilter === 'All' || p.status === statusFilter;
      return mSearch && mMethod && mStatus;
    });
  }, [payments, search, methodFilter, statusFilter]);

  const handleSettle = (txn) => {
    const updated = dataService.updateItem('payments', txn.id, {
      settlementStatus: 'Settled',
    });
    setPayments(updated);
    toast.success(`Transaction ${txn.id} marked as Settled.`);
  };

  const handleExport = () => {
    exportToExcel(filtered, 'oxro-payments-report', 'Payments');
    toast.success('Payment report exported to Excel.');
  };

  const successSum = payments
    .filter((p) => p.status === 'Success')
    .reduce((s, p) => s + p.amount, 0);
  const upiCount = payments.filter((p) => p.method === 'UPI').length;
  const failedCount = payments.filter((p) => p.status === 'Failed').length;
  const pendingCount = payments.filter((p) => p.status === 'Pending').length;

  const columns = [
    {
      key: 'id',
      label: 'Transaction / Order',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-ink font-mono text-xs">{r.id}</p>
          <p className="text-xs text-ink-secondary">{r.orderId}</p>
        </div>
      ),
    },
    { key: 'customerName', label: 'Customer', sortable: true },
    { key: 'method', label: 'Method', sortable: true },
    { key: 'gateway', label: 'Gateway' },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (r) => <span className="font-semibold text-ink">{formatCurrency(r.amount)}</span>,
    },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'settlementStatus',
      label: 'Settlement',
      render: (r) => <StatusBadge status={r.settlementStatus} />,
    },
    {
      key: 'date',
      label: 'Timestamp',
      render: (r) => <span className="text-xs text-ink-secondary">{formatDateTime(r.date)}</span>,
    },
    {
      key: 'actions',
      label: 'Action',
      render: (r) =>
        r.settlementStatus === 'Pending Settlement' ? (
          <Button size="xs" variant="support" onClick={() => handleSettle(r)}>
            Settle
          </Button>
        ) : (
          <span className="text-xs text-ink-muted">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Payment Management"
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Payments' }]}
        actions={
          <Button variant="navy" icon={Download} onClick={handleExport}>
            Export Excel
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Successful Volume" value={formatCurrency(successSum)} icon={CheckCircle2} accent="green" />
        <StatCard title="UPI Transactions" value={upiCount} icon={CreditCard} accent="blue" />
        <StatCard title="Pending Payments" value={pendingCount} icon={Clock} accent="amber" />
        <StatCard title="Failed Transactions" value={failedCount} icon={XCircle} accent="red" />
      </div>

      <div className="card-surface p-4 flex flex-col md:flex-row gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search Transaction ID, Order ID, or customer..." />
        <Select
          value={methodFilter}
          onChange={(e) => setMethodFilter(e.target.value)}
          options={['All', 'UPI', 'Card', 'Wallet']}
          containerClassName="md:w-40"
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={['All', 'Success', 'Pending', 'Failed']}
          containerClassName="md:w-40"
        />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={6} />
      </div>
    </div>
  );
}
