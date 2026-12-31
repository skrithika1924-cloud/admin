import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Eye, MapPin, Phone, Store, Bike, XCircle, AlertTriangle } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { dataService } from '../../services/dataService';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

const TRACK_STEPS = ['Pending', 'Preparing', 'Ready for Pickup', 'Out for Delivery', 'Delivered'];

export default function OrderSupport() {
  const [orders, setOrders] = useState(() => dataService.getCollection('orders'));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [complaintText, setComplaintText] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      const mSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.restaurantName.toLowerCase().includes(q);
      const mStatus = statusFilter === 'All' || o.status === statusFilter;
      return mSearch && mStatus;
    });
  }, [orders, search, statusFilter]);

  const handleOpen = (row) => {
    setSelected(row);
    setComplaintText(row.complaint || '');
  };

  const handleSaveComplaint = () => {
    if (!selected) return;
    const updated = dataService.updateItem('orders', selected.id, {
      complaint: complaintText.trim(),
    });
    setOrders(updated);
    setSelected(updated.find((x) => x.id === selected.id));
    toast.success('Order complaint note saved.');
  };

  const handleRequestCancel = () => {
    if (!selected) return;
    const updated = dataService.updateItem('orders', selected.id, {
      complaint:
        complaintText.trim() || 'Cancellation requested via Support Desk — awaiting confirmation.',
    });
    setOrders(updated);
    setSelected(updated.find((x) => x.id === selected.id));
    toast.success(`Cancellation request flagged for ${selected.id}.`);
  };

  const columns = [
    {
      key: 'id',
      label: 'Order ID',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.id}</p>
          <p className="text-[11px] text-ink-secondary">{formatDateTime(r.createdAt)}</p>
        </div>
      ),
    },
    {
      key: 'customerName',
      label: 'Customer',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-ink">{r.customerName}</p>
          <p className="text-xs text-ink-secondary">{r.customerPhone}</p>
        </div>
      ),
    },
    { key: 'restaurantName', label: 'Restaurant', sortable: true },
    { key: 'partnerName', label: 'Delivery Partner' },
    {
      key: 'total',
      label: 'Total',
      sortable: true,
      render: (r) => <span className="font-semibold text-ink">{formatCurrency(r.total)}</span>,
    },
    {
      key: 'paymentStatus',
      label: 'Payment',
      render: (r) => <StatusBadge status={r.paymentStatus} />,
    },
    {
      key: 'status',
      label: 'Order Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Action',
      render: (r) => (
        <Button size="xs" variant="outline" icon={Eye} onClick={() => handleOpen(r)}>
          Track
        </Button>
      ),
    },
  ];

  const stepIndex = selected ? TRACK_STEPS.indexOf(selected.status) : -1;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Order Support"
        subtitle="Track live deliveries, inspect order parties, and handle cancellation requests or complaints."
        breadcrumbs={[{ label: 'Support', to: '/support/dashboard' }, { label: 'Order Support' }]}
      />

      <div className="card-surface p-4 flex flex-col sm:flex-row gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by Order ID, customer, or restaurant..."
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={['All', 'Pending', 'Preparing', 'Ready for Pickup', 'Out for Delivery', 'Delivered', 'Cancelled']}
          containerClassName="sm:w-52"
        />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={6} />
      </div>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Order Support — ${selected.id}` : ''}
        subtitle={selected ? `ETA: ${selected.eta} • ${selected.paymentMethod} (${selected.paymentStatus})` : ''}
        size="lg"
        footer={
          selected && (
            <>
              <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                Close
              </Button>
              {selected.status !== 'Delivered' && selected.status !== 'Cancelled' && (
                <Button variant="warning" size="sm" icon={XCircle} onClick={handleRequestCancel}>
                  Flag Cancellation Request
                </Button>
              )}
              <Button variant="support" size="sm" onClick={handleSaveComplaint}>
                Save Complaint Note
              </Button>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            {/* Delivery tracking stepper */}
            {selected.status !== 'Cancelled' ? (
              <div className="p-4 rounded-xl bg-slate-50 border border-borderline">
                <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-3">
                  Live Delivery Tracking
                </p>
                <div className="grid grid-cols-5 gap-2">
                  {TRACK_STEPS.map((st, idx) => {
                    const done = stepIndex >= idx;
                    return (
                      <div key={st} className="text-center">
                        <div
                          className={`h-2 rounded-full mb-2 ${
                            done ? 'bg-support' : 'bg-slate-200'
                          }`}
                        />
                        <p
                          className={`text-[10px] font-medium leading-tight ${
                            done ? 'text-support-dark font-semibold' : 'text-ink-muted'
                          }`}
                        >
                          {st}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-status-danger font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                This order has been cancelled. Payment status: {selected.paymentStatus}.
              </div>
            )}

            {/* 3 party cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3.5 rounded-xl border border-borderline space-y-1">
                <p className="font-semibold text-ink flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-support" /> Customer
                </p>
                <p className="font-medium text-ink">{selected.customerName}</p>
                <p className="text-ink-secondary flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {selected.customerPhone}
                </p>
                <p className="text-ink-muted leading-snug">{selected.address}</p>
              </div>
              <div className="p-3.5 rounded-xl border border-borderline space-y-1">
                <p className="font-semibold text-ink flex items-center gap-1.5">
                  <Store className="w-3.5 h-3.5 text-brand" /> Restaurant
                </p>
                <p className="font-medium text-ink">{selected.restaurantName}</p>
                <p className="text-ink-secondary">ID: {selected.restaurantId}</p>
              </div>
              <div className="p-3.5 rounded-xl border border-borderline space-y-1">
                <p className="font-semibold text-ink flex items-center gap-1.5">
                  <Bike className="w-3.5 h-3.5 text-navy" /> Delivery Partner
                </p>
                <p className="font-medium text-ink">{selected.partnerName}</p>
                <p className="text-ink-secondary">ETA: {selected.eta}</p>
              </div>
            </div>

            {/* Items & bill */}
            <div className="p-4 rounded-xl bg-slate-50 border border-borderline text-xs space-y-1.5">
              <p className="font-semibold text-ink mb-2">Order Items</p>
              {selected.items.map((it) => (
                <p key={it} className="text-ink-secondary">• {it}</p>
              ))}
              <div className="border-t border-borderline pt-2 mt-2 flex justify-between font-bold text-ink text-sm">
                <span>Total Paid ({selected.paymentMethod})</span>
                <span>{formatCurrency(selected.total)}</span>
              </div>
            </div>

            {/* Complaint field */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">
                Order Complaint / Cancellation Notes
              </label>
              <textarea
                rows={3}
                value={complaintText}
                onChange={(e) => setComplaintText(e.target.value)}
                placeholder="Log customer complaints, missing items, or cancellation requests..."
                className="w-full rounded-xl border border-borderline p-3 text-xs focus:border-support focus:outline-none focus:ring-2 focus:ring-support/15"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
