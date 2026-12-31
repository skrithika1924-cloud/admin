import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Eye, MessageSquare } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime, generateId } from '../../utils/formatters';

export default function TicketManagement() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState(() => dataService.getCollection('tickets'));
  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [comment, setComment] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      customerName: '',
      orderId: '',
      category: 'Order Delay',
      priority: 'Medium',
      assignedTo: 'Ananya Sharma',
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      const mSearch =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        t.customerName.toLowerCase().includes(q);
      const mPrio = priorityFilter === 'All' || t.priority === priorityFilter;
      return mSearch && mPrio;
    });
  }, [tickets, search, priorityFilter]);

  const onCreate = (values) => {
    const newId = generateId('TKT');
    const newTicket = {
      id: newId,
      ...values,
      status: 'Open',
      createdAt: new Date().toISOString(),
      comments: [],
      history: [`Ticket ${newId} created by ${user?.name || 'Support'}`],
    };
    const updated = dataService.addItem('tickets', newTicket);
    setTickets(updated);
    reset();
    setCreateOpen(false);
    toast.success(`Ticket ${newId} created!`);
  };

  const handleUpdate = (id, patch, historyNote) => {
    const updated = dataService.updateItem('tickets', id, (t) => ({
      ...t,
      ...patch,
      history: historyNote ? [...(t.history || []), historyNote] : t.history,
    }));
    setTickets(updated);
    if (selected?.id === id) setSelected(updated.find((x) => x.id === id));
    toast.success('Ticket updated.');
  };

  const handleAddComment = () => {
    if (!comment.trim() || !selected) return;
    const updated = dataService.updateItem('tickets', selected.id, (t) => ({
      ...t,
      comments: [...(t.comments || []), `${user?.name || 'Agent'}: ${comment.trim()}`],
      history: [...(t.history || []), `Comment added by ${user?.name || 'Agent'}`],
    }));
    setTickets(updated);
    setSelected(updated.find((x) => x.id === selected.id));
    setComment('');
    toast.success('Internal comment added.');
  };

  const columns = [
    {
      key: 'id',
      label: 'Ticket ID',
      sortable: true,
      render: (r) => <span className="font-semibold text-ink">{r.id}</span>,
    },
    {
      key: 'title',
      label: 'Subject & Order',
      render: (r) => (
        <div>
          <p className="font-medium text-ink max-w-[240px] truncate">{r.title}</p>
          <p className="text-xs text-ink-secondary">{r.orderId || 'General'}</p>
        </div>
      ),
    },
    { key: 'customerName', label: 'Customer', sortable: true },
    { key: 'category', label: 'Category' },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (r) => <StatusBadge status={r.priority} />,
    },
    { key: 'assignedTo', label: 'Assignee' },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'actions',
      label: 'Action',
      render: (r) => (
        <Button size="xs" variant="outline" icon={Eye} onClick={() => setSelected(r)}>
          Manage
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Ticket Management"
        subtitle="Create, assign, prioritize, and track internal support tickets with full history."
        breadcrumbs={[{ label: 'Support', to: '/support/dashboard' }, { label: 'Ticket Management' }]}
        actions={
          <Button variant="support" icon={Plus} onClick={() => setCreateOpen(true)}>
            Create Ticket
          </Button>
        }
      />

      <div className="card-surface p-4 flex flex-col sm:flex-row gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search Ticket ID, subject, or customer..." />
        <Select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          options={['All', 'Low', 'Medium', 'High', 'Critical']}
          containerClassName="sm:w-44"
        />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={6} />
      </div>

      {/* Create Ticket Modal */}
      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Support Ticket"
        subtitle="A unique Ticket ID will be auto-generated."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button variant="support" size="sm" onClick={handleSubmit(onCreate)}>
              Generate Ticket
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <Input
            label="Ticket Title"
            placeholder="e.g. Delayed order refund inquiry"
            error={errors.title?.message}
            {...register('title', { required: 'Title is required' })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Input
              label="Customer Name"
              placeholder="Priya Nair"
              error={errors.customerName?.message}
              {...register('customerName', { required: 'Customer name is required' })}
            />
            <Input label="Linked Order ID" placeholder="ORD-9081" {...register('orderId')} />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Category"
              options={['Order Delay', 'Payment', 'Refund', 'Offers', 'Missing Items', 'General']}
              {...register('category')}
            />
            <Select
              label="Priority"
              options={['Low', 'Medium', 'High', 'Critical']}
              {...register('priority')}
            />
            <Select
              label="Assign To"
              options={['Ananya Sharma', 'Rohan Mehta', 'Karan Malhotra']}
              {...register('assignedTo')}
            />
          </div>
        </form>
      </Modal>

      {/* Ticket Detail Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.id}: ${selected.title}` : ''}
        subtitle={selected ? `Created ${formatDateTime(selected.createdAt)} • ${selected.customerName}` : ''}
        size="lg"
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-slate-50 border border-borderline">
              <Select
                label="Status"
                value={selected.status}
                options={['Open', 'In Progress', 'Pending', 'Resolved', 'Closed']}
                onChange={(e) =>
                  handleUpdate(selected.id, { status: e.target.value }, `Status changed to ${e.target.value}`)
                }
              />
              <Select
                label="Priority"
                value={selected.priority}
                options={['Low', 'Medium', 'High', 'Critical']}
                onChange={(e) =>
                  handleUpdate(selected.id, { priority: e.target.value }, `Priority changed to ${e.target.value}`)
                }
              />
              <Select
                label="Assigned Agent"
                value={selected.assignedTo}
                options={['Ananya Sharma', 'Rohan Mehta', 'Karan Malhotra']}
                onChange={(e) =>
                  handleUpdate(selected.id, { assignedTo: e.target.value }, `Reassigned to ${e.target.value}`)
                }
              />
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5" /> Internal Comments
              </p>
              <div className="space-y-2 max-h-32 overflow-y-auto">
                {(selected.comments || []).length === 0 && (
                  <p className="text-xs text-ink-muted italic">No comments yet.</p>
                )}
                {(selected.comments || []).map((c, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/70 text-xs">
                    {c}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add an internal update..."
                  className="flex-1 rounded-xl border border-borderline px-3 py-2 text-xs focus:border-support focus:outline-none"
                />
                <Button variant="support" size="sm" onClick={handleAddComment}>
                  Post
                </Button>
              </div>
            </div>

            <div className="border-t border-borderline pt-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                Ticket History
              </p>
              <ul className="space-y-1.5 text-xs text-ink-secondary">
                {(selected.history || []).map((h, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-support" />
                    {h}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
