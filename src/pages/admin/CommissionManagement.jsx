import { useState } from 'react';
import { toast } from 'sonner';
import { Percent, IndianRupee, Download, Edit3, Save } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import DataTable from '../../components/common/DataTable';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { exportToExcel, formatCurrency } from '../../utils/formatters';

export default function CommissionManagement() {
  const { user } = useAuth();
  const [restaurants, setRestaurants] = useState(() =>
    dataService.getCollection('restaurants')
  );
  const [editing, setEditing] = useState(null);
  const [rateInput, setRateInput] = useState('');
  const [history, setHistory] = useState([
    { id: 1, restaurant: 'SpiceCraft Kitchen', change: '17% → 18%', by: 'Vikram Deshmukh', date: '15 Dec 2026' },
    { id: 2, restaurant: 'Udupi Heritage', change: '16% → 15%', by: 'Vikram Deshmukh', date: '04 Dec 2026' },
  ]);

  const totalEarned = restaurants.reduce(
    (s, r) => s + Math.round((r.revenue * r.commissionRate) / 100),
    0
  );
  const avgRate = (
    restaurants.reduce((s, r) => s + r.commissionRate, 0) /
    Math.max(1, restaurants.length)
  ).toFixed(1);

  const handleSaveRate = () => {
    const num = Number(rateInput);
    if (!editing || Number.isNaN(num) || num < 0 || num > 50) {
      toast.error('Commission rate must be between 0% and 50%.');
      return;
    }
    const prev = editing.commissionRate;
    const updated = dataService.updateItem('restaurants', editing.id, {
      commissionRate: num,
    });
    setRestaurants(updated);
    setHistory((h) => [
      {
        id: Date.now(),
        restaurant: editing.name,
        change: `${prev}% → ${num}%`,
        by: user?.name || 'Admin',
        date: new Date().toLocaleDateString('en-IN'),
      },
      ...h,
    ]);
    dataService.appendAuditLog(
      user?.name,
      `Updated commission for ${editing.name} (${prev}% → ${num}%)`,
      'Commission Management'
    );
    toast.success(`Commission updated for ${editing.name}.`);
    setEditing(null);
  };

  const handleExport = () => {
    exportToExcel(
      restaurants.map((r) => ({
        ID: r.id,
        Restaurant: r.name,
        City: r.city,
        Revenue: r.revenue,
        CommissionRate: `${r.commissionRate}%`,
        CommissionEarned: Math.round((r.revenue * r.commissionRate) / 100),
      })),
      'oxro-commission-report',
      'Commissions'
    );
    toast.success('Commission report exported!');
  };

  const columns = [
    {
      key: 'name',
      label: 'Restaurant',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.name}</p>
          <p className="text-xs text-ink-secondary">{r.city}</p>
        </div>
      ),
    },
    {
      key: 'revenue',
      label: 'Gross Revenue',
      sortable: true,
      render: (r) => formatCurrency(r.revenue),
    },
    {
      key: 'commissionRate',
      label: 'Commission %',
      sortable: true,
      render: (r) => (
        <span className="px-2.5 py-1 rounded-lg bg-navy-50 text-navy font-bold text-xs">
          {r.commissionRate}%
        </span>
      ),
    },
    {
      key: 'earned',
      label: 'Platform Earnings',
      render: (r) => (
        <span className="font-semibold text-status-success">
          {formatCurrency((r.revenue * r.commissionRate) / 100)}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Update',
      render: (r) => (
        <Button
          size="xs"
          variant="outline"
          icon={Edit3}
          onClick={() => {
            setEditing(r);
            setRateInput(String(r.commissionRate));
          }}
        >
          Edit %
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Commission Management"
        subtitle="Configure restaurant-wise commission rates, platform charges, and export reports."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Commissions' }]}
        actions={
          <Button variant="navy" icon={Download} onClick={handleExport}>
            Export Report
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard title="Total Commission Earned" value={formatCurrency(totalEarned)} icon={IndianRupee} accent="green" />
        <StatCard title="Average Commission Rate" value={`${avgRate}%`} icon={Percent} accent="blue" />
        <StatCard title="Platform Fee / Order" value="₹5 Flat" subtitle="handling charge" icon={IndianRupee} accent="navy" />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={restaurants} pageSize={7} />
      </div>

      <div className="card-surface p-5 space-y-3">
        <h3 className="text-base font-semibold text-ink">Commission Revision History</h3>
        <div className="divide-y divide-borderline text-xs">
          {history.map((h) => (
            <div key={h.id} className="py-2.5 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-ink">{h.restaurant}</p>
                <p className="text-ink-secondary">Updated by {h.by}</p>
              </div>
              <div className="text-right">
                <span className="font-bold text-brand">{h.change}</span>
                <p className="text-ink-muted">{h.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        isOpen={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Edit Commission — ${editing?.name || ''}`}
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setEditing(null)}>Cancel</Button>
            <Button variant="navy" size="sm" icon={Save} onClick={handleSaveRate}>Save Rate</Button>
          </>
        }
      >
        <Input
          label="Commission Percentage (%)"
          type="number"
          step="0.5"
          value={rateInput}
          onChange={(e) => setRateInput(e.target.value)}
          helperText="Allowed range: 0% to 50%"
        />
      </Modal>
    </div>
  );
}
