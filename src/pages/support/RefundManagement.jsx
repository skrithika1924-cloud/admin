import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Eye, Send, StickyNote, Info } from 'lucide-react';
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

export default function SupportRefundManagement() {
  const { user } = useAuth();
  const [refunds, setRefunds] = useState(() => dataService.getCollection('refunds'));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [noteText, setNoteText] = useState('');
  const [supportStatusInput, setSupportStatusInput] = useState('Under Review');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return refunds.filter((r) => {
      const matchSearch =
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.orderId.toLowerCase().includes(q) ||
        r.customerName.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || r.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [refunds, search, statusFilter]);

  const openDetails = (row) => {
    setSelected(row);
    setSupportStatusInput(row.supportStatus || 'Under Review');
    setNoteText('');
  };

  const handleAddNote = () => {
    if (!noteText.trim() || !selected) return;
    const updated = dataService.updateItem('refunds', selected.id, (r) => ({
      ...r,
      internalNotes: [...(r.internalNotes || []), `${user?.name || 'Support'}: ${noteText.trim()}`],
    }));
    setRefunds(updated);
    setSelected(updated.find((x) => x.id === selected.id));
    setNoteText('');
    toast.success('Internal note added.');
  };

  const handleUpdateSupportStatus = () => {
    if (!selected) return;
    const updated = dataService.updateItem('refunds', selected.id, {
      supportStatus: supportStatusInput,
    });
    setRefunds(updated);
    setSelected(updated.find((x) => x.id === selected.id));
    toast.success(`Support status updated to "${supportStatusInput}".`);
  };

  const handleForwardToAdmin = (row) => {
    const target = row || selected;
    if (!target || target.forwardedToAdmin) return;
    const updated = dataService.updateItem('refunds', target.id, (r) => ({
      ...r,
      forwardedToAdmin: true,
      status: r.status === 'Pending' ? 'Forwarded' : r.status,
      supportStatus: 'Forwarded to Admin',
      internalNotes: [
        ...(r.internalNotes || []),
        `Forwarded to Admin by ${user?.name || 'Support'} on ${new Date().toLocaleDateString('en-IN')}.`,
      ],
    }));
    setRefunds(updated);
    if (selected?.id === target.id) {
      setSelected(updated.find((x) => x.id === target.id));
    }
    dataService.appendAuditLog(
      user?.name,
      `Forwarded Refund ${target.id} to Admin`,
      'Support Refunds'
    );
    toast.success(`Refund ${target.id} forwarded to Admin for approval.`);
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
    {
      key: 'customerName',
      label: 'Customer',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-ink">{r.customerName}</p>
          <p className="text-xs text-ink-secondary">{r.customerEmail}</p>
        </div>
      ),
    },
    {
      key: 'reason',
      label: 'Reason',
      render: (r) => <p className="max-w-[220px] truncate text-xs text-ink">{r.reason}</p>,
    },
    {
      key: 'amount',
      label: 'Amount',
      sortable: true,
      render: (r) => <span className="font-semibold text-ink">{formatCurrency(r.amount)}</span>,
    },
    { key: 'paymentMethod', label: 'Method' },
    {
      key: 'status',
      label: 'Refund Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'requestedAt',
      label: 'Requested',
      sortable: true,
      render: (r) => <span className="text-xs text-ink-secondary">{formatDateTime(r.requestedAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex items-center gap-1.5">
          <Button size="xs" variant="outline" icon={Eye} onClick={() => openDetails(r)}>
            Details
          </Button>
          {!r.forwardedToAdmin && r.status === 'Pending' && (
            <Button
              size="xs"
              variant="support"
              icon={Send}
              onClick={() => handleForwardToAdmin(r)}
            >
              Forward
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Refund Management"
        subtitle="Track customer refund requests, add internal notes, and forward eligible cases to Admin."
        breadcrumbs={[{ label: 'Support', to: '/support/dashboard' }, { label: 'Refund Management' }]}
      />

      {/* Permission notice */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-support-light border border-emerald-200 text-xs text-support-dark">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-support" />
        <p>
          <strong>Role Permission Notice:</strong> Support staff can track refunds, add
          internal notes, update support status, and forward requests to Admin. Final{' '}
          <strong>approval or rejection</strong> can only be performed in the Admin Panel.
        </p>
      </div>

      {/* Filters */}
      <div className="card-surface p-4 flex flex-col sm:flex-row gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search by Refund ID, Order ID, or customer..."
        />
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

      {/* Details Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Refund ${selected.id}` : ''}
        subtitle={selected ? `Linked Order: ${selected.orderId}` : ''}
        size="lg"
        footer={
          selected && (
            <>
              <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                Close
              </Button>
              {!selected.forwardedToAdmin && selected.status === 'Pending' && (
                <Button
                  variant="support"
                  size="sm"
                  icon={Send}
                  onClick={() => handleForwardToAdmin(selected)}
                >
                  Forward to Admin
                </Button>
              )}
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                <p className="text-ink-secondary">Customer</p>
                <p className="font-semibold text-ink mt-0.5">{selected.customerName}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                <p className="text-ink-secondary">Amount</p>
                <p className="font-bold text-ink mt-0.5">{formatCurrency(selected.amount)}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                <p className="text-ink-secondary">Payment</p>
                <p className="font-semibold text-ink mt-0.5">{selected.paymentMethod}</p>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-borderline">
                <p className="text-ink-secondary">Status</p>
                <div className="mt-1"><StatusBadge status={selected.status} /></div>
              </div>
            </div>

            <div className="text-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-1">
                Refund Reason
              </p>
              <p className="text-ink">{selected.reason}</p>
              {selected.rejectionReason && (
                <p className="mt-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-status-danger">
                  <strong>Admin Rejection Reason:</strong> {selected.rejectionReason}
                </p>
              )}
            </div>

            {/* Update Support Status */}
            <div className="flex flex-col sm:flex-row gap-2.5 items-end p-4 rounded-xl bg-slate-50 border border-borderline">
              <Select
                label="Support Tracking Status"
                value={supportStatusInput}
                onChange={(e) => setSupportStatusInput(e.target.value)}
                options={[
                  'Under Review',
                  'Verification Needed',
                  'Forwarded to Admin',
                  'Escalated',
                  'Completed',
                ]}
                containerClassName="flex-1 w-full"
              />
              <Button variant="primary" size="sm" onClick={handleUpdateSupportStatus}>
                Update Status
              </Button>
            </div>

            {/* Internal Notes */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary flex items-center gap-1.5">
                <StickyNote className="w-3.5 h-3.5" /> Internal Notes
              </p>
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {(selected.internalNotes || []).map((note, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs text-ink"
                  >
                    {note}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Write an internal support note..."
                  className="flex-1 rounded-xl border border-borderline px-3 py-2 text-xs focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/15"
                />
                <Button variant="outline" size="sm" onClick={handleAddNote}>
                  Add Note
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
