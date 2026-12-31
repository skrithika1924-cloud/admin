import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Eye, CheckCircle2, XCircle, RefreshCw } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency, formatDateTime } from '../../utils/formatters';

export default function AdminRefundManagement() {
  const { user } = useAuth();
  const [refunds, setRefunds] = useState(() => dataService.getCollection('refunds'));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return refunds.filter((r) => {
      const mSearch =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.orderId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q);
      const mStatus = statusFilter === 'All' || r.status === statusFilter;
      return mSearch && mStatus;
    });
  }, [refunds, search, statusFilter]);

  const updateRefund = (id, patch, msg) => {
    const updated = dataService.updateItem('refunds', id, patch);
    setRefunds(updated);
    if (selected?.id === id) setSelected(updated.find((r) => r.id === id));
    dataService.appendAuditLog(user?.name, `${msg} (${id})`, 'Admin Refunds');
    toast.success(msg);
  };

  const handleRejectConfirm = () => {
    if (!rejectReason.trim()) {
      toast.error('Please provide a rejection reason.');
      return;
    }
    updateRefund(
      rejectModal.id,
      {
        status: 'Rejected',
        supportStatus: 'Rejected by Admin',
        rejectionReason: rejectReason.trim(),
      },
      `Refund ${rejectModal.id} rejected`
    );
    setRejectReason('');
    setRejectModal(null);
  };

  const columns = [
    {
      key: 'id',
      label: 'Refund / Order',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.id}</p>
          <p className="text-xs text-ink-secondary">{r.orderId}</p>
        </div>
      ),
    },
    { key: 'customerName', label: 'Customer', sortable: true },
    {
      key: 'reason',
      label: 'Reason',
      render: (r) => <p className="text-xs max-w-[210px] truncate">{r.reason}</p>,
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (r) => <span className="font-bold text-ink">{formatCurrency(r.amount)}</span>,
    },
    { key: 'paymentMethod', label: 'Method' },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'requestedAt',
      label: 'Requested',
      render: (r) => <span className="text-xs text-ink-secondary">{formatDateTime(r.requestedAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Decision Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5 flex-wrap">
          <Button size="xs" variant="outline" icon={Eye} onClick={() => setSelected(r)}>
            View
          </Button>
          {(r.status === 'Pending' || r.status === 'Forwarded') && (
            <>
              <Button
                size="xs"
                variant="support"
                icon={CheckCircle2}
                onClick={() =>
                  updateRefund(
                    r.id,
                    { status: 'Approved', supportStatus: 'Approved by Admin' },
                    `Approved refund ${r.id}`
                  )
                }
              >
                Approve
              </Button>
              <Button
                size="xs"
                variant="danger"
                icon={XCircle}
                onClick={() => {
                  setRejectModal(r);
                  setRejectReason('');
                }}
              >
                Reject
              </Button>
            </>
          )}
          {r.status === 'Approved' && (
            <Button
              size="xs"
              variant="primary"
              icon={RefreshCw}
              onClick={() =>
                updateRefund(
                  r.id,
                  { status: 'Processed', supportStatus: 'Completed' },
                  `Processed payout for ${r.id}`
                )
              }
            >
              Process
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Refund Management (Admin)"
        subtitle="Full approval, rejection, and payout processing authority for all customer refunds."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Refunds' }]}
      />

      <div className="card-surface p-4 flex flex-col sm:flex-row gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search Refund ID, Order ID, or customer..." />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={['All', 'Pending', 'Forwarded', 'Approved', 'Processed', 'Rejected']}
          containerClassName="sm:w-48"
        />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={6} />
      </div>

      {/* View Detail Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Refund ${selected.id}` : ''}
        subtitle={selected ? `Order ${selected.orderId} • ${selected.customerName}` : ''}
        size="lg"
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                <p className="text-ink-secondary">Amount</p>
                <p className="font-bold text-ink text-sm mt-0.5">{formatCurrency(selected.amount)}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                <p className="text-ink-secondary">Method</p>
                <p className="font-semibold text-ink mt-0.5">{selected.paymentMethod}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                <p className="text-ink-secondary">Forwarded</p>
                <p className="font-semibold text-ink mt-0.5">{selected.forwardedToAdmin ? 'Yes' : 'Direct'}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                <p className="text-ink-secondary">Status</p>
                <div className="mt-1"><StatusBadge status={selected.status} /></div>
              </div>
            </div>

            <div className="p-3.5 rounded-xl border border-borderline">
              <p className="font-semibold text-ink mb-1">Reason</p>
              <p className="text-ink-secondary">{selected.reason}</p>
            </div>

            {selected.rejectionReason && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-status-danger">
                <strong>Rejection Reason:</strong> {selected.rejectionReason}
              </div>
            )}

            <div>
              <p className="font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                Support & Admin Notes History
              </p>
              <div className="space-y-1.5">
                {(selected.internalNotes || []).map((n, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200/70 text-ink">
                    {n}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Reason Modal */}
      <Modal
        isOpen={Boolean(rejectModal)}
        onClose={() => setRejectModal(null)}
        title={`Reject Refund ${rejectModal?.id || ''}`}
        subtitle="Provide a clear policy reason for the customer and support log."
        size="sm"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setRejectModal(null)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" onClick={handleRejectConfirm}>
              Confirm Rejection
            </Button>
          </>
        }
      >
        <textarea
          rows={4}
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          placeholder="e.g. Outside refundable SLA or insufficient proof..."
          className="w-full rounded-xl border border-borderline p-3 text-sm focus:border-status-danger focus:outline-none focus:ring-2 focus:ring-red-100"
        />
      </Modal>
    </div>
  );
}
