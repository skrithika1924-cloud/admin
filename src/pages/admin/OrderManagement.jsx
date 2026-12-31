import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Eye, Bike, XCircle } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal, { ConfirmDialog } from '../../components/common/Modal';
import Select from '../../components/common/Select';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const STATUS_TABS = [
  'All Orders',
  'Live Orders',
  'Pending',
  'Preparing',
  'Ready for Pickup',
  'Out for Delivery',
  'Delivered',
  'Cancelled',
];

export default function OrderManagement() {
  const { user } = useAuth();
  const [orders, setOrders] = useState(() => dataService.getCollection('orders'));
  const [partners] = useState(() => dataService.getCollection('deliveryPartners'));
  const [activeTab, setActiveTab] = useState('All Orders');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      let mTab = true;
      if (activeTab === 'Live Orders') {
        mTab = ['Pending', 'Preparing', 'Ready for Pickup', 'Out for Delivery'].includes(o.status);
      } else if (activeTab !== 'All Orders') {
        mTab = o.status === activeTab;
      }
      const mSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.restaurantName.toLowerCase().includes(q);
      return mTab && mSearch;
    });
  }, [orders, activeTab, search]);

  const updateOrder = (id, patch, msg) => {
    const updated = dataService.updateItem('orders', id, patch);
    setOrders(updated);
    if (selected?.id === id) setSelected(updated.find((o) => o.id === id));
    dataService.appendAuditLog(user?.name, `${msg} (${id})`, 'Order Management');
    toast.success(msg);
  };

  const handleConfirmCancel = () => {
    if (!cancelTarget) return;
    updateOrder(
      cancelTarget.id,
      { status: 'Cancelled', eta: 'Cancelled', paymentStatus: cancelTarget.paymentStatus === 'Paid' ? 'Refunded' : cancelTarget.paymentStatus },
      `Order ${cancelTarget.id} cancelled`
    );
    setCancelTarget(null);
  };

  const activePartners = partners.filter((p) => p.status === 'Active');

  const columns = [
    {
      key: 'id',
      label: 'Order',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.id}</p>
          <p className="text-[11px] text-ink-secondary">{formatDateTime(r.createdAt)}</p>
        </div>
      ),
    },
    { key: 'customerName', label: 'Customer', sortable: true },
    { key: 'restaurantName', label: 'Restaurant', sortable: true },
    {
      key: 'partnerName',
      label: 'Partner',
      render: (r) => (
        <span className={r.partnerName === 'Unassigned' ? 'text-status-warning font-medium text-xs' : 'text-xs text-ink'}>
          {r.partnerName}
        </span>
      ),
    },
    {
      key: 'total',
      label: 'Total',
      sortable: true,
      render: (r) => <span className="font-semibold text-ink">{formatCurrency(r.total)}</span>,
    },
    { key: 'paymentStatus', label: 'Payment', render: (r) => <StatusBadge status={r.paymentStatus} /> },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-1.5">
          <Button size="xs" variant="outline" icon={Eye} onClick={() => setSelected(r)}>
            Manage
          </Button>
          {r.status !== 'Delivered' && r.status !== 'Cancelled' && (
            <Button size="xs" variant="danger" icon={XCircle} onClick={() => setCancelTarget(r)}>
              Cancel
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Order Management"
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Orders' }]}
      />

      <div className="flex flex-wrap gap-1.5">
        {STATUS_TABS.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setActiveTab(t)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
              activeTab === t
                ? 'bg-navy text-white border-navy shadow-sm'
                : 'bg-white text-ink-secondary border-borderline hover:bg-slate-50'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="card-surface p-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search Order ID, customer, or restaurant..." />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={6} />
      </div>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Manage Order ${selected.id}` : ''}
        subtitle={selected ? `${selected.customerName} • ${selected.restaurantName}` : ''}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-borderline">
              <Select
                label="Order Status"
                value={selected.status}
                options={['Pending', 'Preparing', 'Ready for Pickup', 'Out for Delivery', 'Delivered', 'Cancelled']}
                onChange={(e) =>
                  updateOrder(
                    selected.id,
                    { status: e.target.value, eta: e.target.value === 'Delivered' ? 'Delivered' : selected.eta },
                    `Order status updated to ${e.target.value}`
                  )
                }
              />
              <Select
                label="Assign Delivery Partner"
                value={selected.partnerId || ''}
                placeholder="Select partner..."
                options={activePartners.map((p) => ({ value: p.id, label: `${p.name} (${p.city})` }))}
                onChange={(e) => {
                  const partner = activePartners.find((p) => p.id === e.target.value);
                  if (partner) {
                    updateOrder(
                      selected.id,
                      { partnerId: partner.id, partnerName: partner.name },
                      `Assigned delivery partner ${partner.name}`
                    );
                  }
                }}
              />
            </div>

            <div className="p-4 rounded-xl border border-borderline text-xs space-y-2">
              <div className="flex items-center justify-between font-semibold text-ink">
                <span className="inline-flex items-center gap-1.5"><Bike className="w-4 h-4 text-brand" /> Delivery Address</span>
                <StatusBadge status={selected.paymentStatus} />
              </div>
              <p className="text-ink-secondary">{selected.address}</p>
              <div className="border-t border-borderline pt-2 space-y-1">
                {selected.items.map((it) => (
                  <p key={it} className="text-ink">• {it}</p>
                ))}
              </div>
              <div className="border-t border-borderline pt-2 grid grid-cols-2 gap-1 text-ink-secondary">
                <span>Subtotal: {formatCurrency(selected.subtotal)}</span>
                <span>Delivery Fee: {formatCurrency(selected.deliveryFee)}</span>
                <span>Discount: −{formatCurrency(selected.discount)}</span>
                <span className="font-bold text-ink">Total ({selected.paymentMethod}): {formatCurrency(selected.total)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        onConfirm={handleConfirmCancel}
        title="Cancel Order?"
        message={`Cancel order ${cancelTarget?.id} for ${cancelTarget?.customerName}? Paid amounts will be flagged as Refunded.`}
        confirmLabel="Cancel Order"
      />
    </div>
  );
}
