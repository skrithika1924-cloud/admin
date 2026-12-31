import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { AlertOctagon, Plus, Eye } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime, generateId } from '../../utils/formatters';

export default function Escalation() {
  const { user } = useAuth();
  const [items, setItems] = useState(() => dataService.getCollection('escalations'));
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      refId: '',
      type: 'High-Value Refund',
      customerName: '',
      reason: '',
      assignedAdmin: 'Vikram Deshmukh',
      severity: 'High',
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(
      (e) =>
        !q ||
        e.id.toLowerCase().includes(q) ||
        e.refId.toLowerCase().includes(q) ||
        e.customerName.toLowerCase().includes(q)
    );
  }, [items, search]);

  const onCreate = (values) => {
    const id = generateId('ESC');
    const updated = dataService.addItem('escalations', {
      id,
      ...values,
      status: 'Open',
      createdAt: new Date().toISOString(),
      history: [`Escalated by ${user?.name || 'Support'} to Admin ${values.assignedAdmin}`],
    });
    setItems(updated);
    dataService.appendAuditLog(
      user?.name,
      `Created Escalation ${id} (${values.type})`,
      'Escalation'
    );
    reset();
    setCreateOpen(false);
    toast.success(`Escalation ${id} sent to Admin!`);
  };

  const columns = [
    {
      key: 'id',
      label: 'Escalation / Ref',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.id}</p>
          <p className="text-xs text-ink-secondary">{r.refId}</p>
        </div>
      ),
    },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'customerName', label: 'Customer', sortable: true },
    {
      key: 'reason',
      label: 'Reason',
      render: (r) => <p className="text-xs text-ink max-w-[240px] truncate">{r.reason}</p>,
    },
    { key: 'assignedAdmin', label: 'Admin Assigned' },
    {
      key: 'severity',
      label: 'Severity',
      render: (r) => <StatusBadge status={r.severity} />,
    },
    {
      key: 'status',
      label: 'Resolution',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'View',
      render: (r) => (
        <Button size="xs" variant="outline" icon={Eye} onClick={() => setSelected(r)}>
          History
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Escalation Center"
        subtitle="Escalate unresolved complaints and high-value refunds to Administration with full audit history."
        breadcrumbs={[{ label: 'Support', to: '/support/dashboard' }, { label: 'Escalation' }]}
        actions={
          <Button variant="danger" icon={Plus} onClick={() => setCreateOpen(true)}>
            New Escalation
          </Button>
        }
      />

      <div className="card-surface p-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search Escalation ID, Reference ID, or customer..." />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={6} />
      </div>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Escalate Issue to Admin"
        subtitle="Immediately notifies the assigned Administrator."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="danger" size="sm" icon={AlertOctagon} onClick={handleSubmit(onCreate)}>
              Submit Escalation
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Reference ID (Order/Refund/Query)"
              placeholder="e.g. REF-501"
              error={errors.refId?.message}
              {...register('refId', { required: 'Reference ID required' })}
            />
            <Input
              label="Customer Name"
              placeholder="Customer name"
              error={errors.customerName?.message}
              {...register('customerName', { required: 'Customer name required' })}
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Type"
              options={['High-Value Refund', 'Unresolved Complaint', 'Payment Dispute', 'Restaurant Misconduct']}
              {...register('type')}
            />
            <Select
              label="Severity"
              options={['Medium', 'High', 'Critical']}
              {...register('severity')}
            />
            <Select
              label="Assign Admin"
              options={['Vikram Deshmukh', 'Pooja Deshpande']}
              {...register('assignedAdmin')}
            />
          </div>
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-ink">Escalation Reason *</label>
            <textarea
              rows={3}
              className="w-full rounded-xl border border-borderline p-3 text-sm focus:border-brand focus:outline-none"
              placeholder="Explain why admin intervention is required..."
              {...register('reason', { required: 'Reason is required' })}
            />
            {errors.reason && (
              <p className="text-xs text-status-danger">{errors.reason.message}</p>
            )}
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Escalation ${selected.id}` : ''}
        subtitle={selected ? `${selected.type} • Ref: ${selected.refId} • ${formatDateTime(selected.createdAt)}` : ''}
      >
        {selected && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-red-50/60 border border-red-100 text-xs text-ink">
              <p className="font-semibold mb-1">Escalation Reason</p>
              <p>{selected.reason}</p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                Escalation History
              </p>
              <div className="space-y-2">
                {selected.history.map((h, i) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs text-ink">
                    <span className="w-2 h-2 rounded-full bg-status-danger shrink-0" />
                    {h}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
