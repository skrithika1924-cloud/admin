import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Eye, UserCheck, UserX, Mail, Phone, MapPin } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal, { ConfirmDialog } from '../../components/common/Modal';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDate } from '../../utils/formatters';

export default function CustomerManagement() {
  const { user } = useAuth();
  const [customers, setCustomers] = useState(() => dataService.getCollection('customers'));
  const [orders] = useState(() => dataService.getCollection('orders'));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [confirmToggle, setConfirmToggle] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      const mSearch =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.id.toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q);
      const mStatus = statusFilter === 'All' || c.status === statusFilter;
      return mSearch && mStatus;
    });
  }, [customers, search, statusFilter]);

  const handleConfirmToggle = () => {
    if (!confirmToggle) return;
    const nextStatus = confirmToggle.status === 'Active' ? 'Inactive' : 'Active';
    const updated = dataService.updateItem('customers', confirmToggle.id, {
      status: nextStatus,
    });
    setCustomers(updated);
    if (selected?.id === confirmToggle.id) {
      setSelected(updated.find((c) => c.id === confirmToggle.id));
    }
    dataService.appendAuditLog(
      user?.name,
      `${nextStatus === 'Active' ? 'Activated' : 'Deactivated'} Customer ${confirmToggle.name}`,
      'Customer Management'
    );
    toast.success(`${confirmToggle.name} is now ${nextStatus}.`);
    setConfirmToggle(null);
  };

  const customerOrders = selected
    ? orders.filter((o) => o.customerId === selected.id || o.customerName === selected.name)
    : [];

  const columns = [
    {
      key: 'id',
      label: 'Customer',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.name}</p>
          <p className="text-xs text-ink-secondary">{r.id} • {r.city}</p>
        </div>
      ),
    },
    {
      key: 'email',
      label: 'Contact',
      render: (r) => (
        <div className="text-xs">
          <p className="text-ink">{r.email}</p>
          <p className="text-ink-secondary">{r.phone}</p>
        </div>
      ),
    },
    {
      key: 'registeredAt',
      label: 'Registered',
      sortable: true,
      render: (r) => <span className="text-xs text-ink-secondary">{formatDate(r.registeredAt)}</span>,
    },
    {
      key: 'totalOrders',
      label: 'Orders',
      sortable: true,
      render: (r) => <span className="font-medium text-ink">{r.totalOrders}</span>,
    },
    {
      key: 'totalSpent',
      label: 'Total Spent',
      sortable: true,
      render: (r) => <span className="font-semibold text-ink">{formatCurrency(r.totalSpent)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-1.5">
          <Button size="xs" variant="outline" icon={Eye} onClick={() => setSelected(r)}>
            Profile
          </Button>
          <Button
            size="xs"
            variant={r.status === 'Active' ? 'danger' : 'support'}
            icon={r.status === 'Active' ? UserX : UserCheck}
            onClick={() => setConfirmToggle(r)}
          >
            {r.status === 'Active' ? 'Deactivate' : 'Activate'}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Management"
        subtitle="Inspect customer profiles, spending trends, order history, and account status."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Customers' }]}
      />

      <div className="card-surface p-4 flex flex-col sm:flex-row gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search name, email, city, or ID..." />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={['All', 'Active', 'Inactive']}
          containerClassName="sm:w-44"
        />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={6} />
      </div>

      {/* Profile Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? selected.name : ''}
        subtitle={selected ? `${selected.id} • Registered ${formatDate(selected.registeredAt)}` : ''}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                <p className="text-ink-secondary flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> Email</p>
                <p className="font-semibold text-ink truncate">{selected.email}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                <p className="text-ink-secondary flex items-center gap-1"><Phone className="w-3.5 h-3.5" /> Phone</p>
                <p className="font-semibold text-ink">{selected.phone}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                <p className="text-ink-secondary flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> Location</p>
                <p className="font-semibold text-ink truncate">{selected.address}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl border border-borderline">
                <p className="text-xs text-ink-secondary">Total Orders</p>
                <p className="text-xl font-bold text-ink">{selected.totalOrders}</p>
              </div>
              <div className="p-3 rounded-xl border border-borderline">
                <p className="text-xs text-ink-secondary">Total Spending</p>
                <p className="text-xl font-bold text-navy">{formatCurrency(selected.totalSpent)}</p>
              </div>
              <div className="p-3 rounded-xl border border-borderline flex flex-col items-center justify-center">
                <p className="text-xs text-ink-secondary mb-1">Status</p>
                <StatusBadge status={selected.status} />
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                Recent Order History
              </h4>
              {customerOrders.length === 0 ? (
                <p className="text-xs text-ink-muted italic">No recent orders recorded in current window.</p>
              ) : (
                <div className="border border-borderline rounded-xl overflow-hidden">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-ink-secondary">
                      <tr>
                        <th className="px-3 py-2">Order ID</th>
                        <th className="px-3 py-2">Restaurant</th>
                        <th className="px-3 py-2">Total</th>
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-borderline">
                      {customerOrders.map((o) => (
                        <tr key={o.id}>
                          <td className="px-3 py-2.5 font-semibold">{o.id}</td>
                          <td className="px-3 py-2.5">{o.restaurantName}</td>
                          <td className="px-3 py-2.5 font-semibold">{formatCurrency(o.total)}</td>
                          <td className="px-3 py-2.5"><StatusBadge status={o.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(confirmToggle)}
        onClose={() => setConfirmToggle(null)}
        onConfirm={handleConfirmToggle}
        variant={confirmToggle?.status === 'Active' ? 'danger' : 'support'}
        title={confirmToggle?.status === 'Active' ? 'Deactivate Customer?' : 'Activate Customer?'}
        message={
          confirmToggle?.status === 'Active'
            ? `Are you sure you want to deactivate ${confirmToggle?.name}? They will not be able to place orders.`
            : `Restore ordering access for ${confirmToggle?.name}?`
        }
        confirmLabel={confirmToggle?.status === 'Active' ? 'Deactivate' : 'Activate'}
      />
    </div>
  );
}
