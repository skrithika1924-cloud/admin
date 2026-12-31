import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Eye, Send, CheckCircle2, UserCheck } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { dataService } from '../../services/dataService';
import { formatDateTime } from '../../utils/formatters';

const AGENTS = ['Ananya Sharma', 'Rohan Mehta', 'Karan Malhotra', 'Unassigned'];

export default function CustomerQueries() {
  const [queries, setQueries] = useState(() => dataService.getCollection('queries'));
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [noteText, setNoteText] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return queries.filter((item) => {
      const mSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.customerName.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.orderId.toLowerCase().includes(q);
      const mCat = categoryFilter === 'All' || item.category === categoryFilter;
      const mStatus = statusFilter === 'All' || item.status === statusFilter;
      return mSearch && mCat && mStatus;
    });
  }, [queries, search, categoryFilter, statusFilter]);

  const syncSelected = (updatedList, id) => {
    setQueries(updatedList);
    setSelected(updatedList.find((x) => x.id === id) || null);
  };

  const handleReply = () => {
    if (!replyText.trim() || !selected) return;
    const updated = dataService.updateItem('queries', selected.id, (item) => ({
      ...item,
      status: item.status === 'Open' ? 'In Progress' : item.status,
      replies: [
        ...(item.replies || []),
        {
          sender: 'Support',
          text: replyText.trim(),
          time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        },
      ],
    }));
    syncSelected(updated, selected.id);
    setReplyText('');
    toast.success('Reply sent to customer.');
  };

  const handleAddNote = () => {
    if (!noteText.trim() || !selected) return;
    const updated = dataService.updateItem('queries', selected.id, (item) => ({
      ...item,
      internalNotes: [...(item.internalNotes || []), noteText.trim()],
    }));
    syncSelected(updated, selected.id);
    setNoteText('');
    toast.success('Internal note saved.');
  };

  const handleUpdateField = (id, patch, msg) => {
    const updated = dataService.updateItem('queries', id, patch);
    setQueries(updated);
    if (selected?.id === id) {
      setSelected(updated.find((x) => x.id === id));
    }
    toast.success(msg);
  };

  const columns = [
    {
      key: 'id',
      label: 'Query / Order',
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
      key: 'subject',
      label: 'Subject & Category',
      render: (r) => (
        <div>
          <p className="text-sm font-medium text-ink max-w-[230px] truncate">{r.subject}</p>
          <p className="text-xs text-ink-secondary">{r.category}</p>
        </div>
      ),
    },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (r) => <StatusBadge status={r.priority} />,
    },
    { key: 'assignedTo', label: 'Assigned To' },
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
            View
          </Button>
          {r.status !== 'Resolved' && r.status !== 'Closed' && (
            <Button
              size="xs"
              variant="support"
              icon={CheckCircle2}
              onClick={() => handleUpdateField(r.id, { status: 'Resolved' }, `${r.id} marked resolved.`)}
            >
              Resolve
            </Button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Customer Queries"
        subtitle="Respond to complaints, delivery delays, missing items, and payment issues."
        breadcrumbs={[{ label: 'Support', to: '/support/dashboard' }, { label: 'Customer Queries' }]}
      />

      <div className="card-surface p-4 flex flex-col md:flex-row gap-3">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search Query ID, Order ID, customer, or subject..."
        />
        <Select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          options={['All', 'Delivery Delay', 'Missing Items', 'Incorrect Order', 'Payment Problem', 'Order Issue']}
          containerClassName="md:w-48"
        />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={['All', 'Open', 'In Progress', 'Pending', 'Resolved', 'Closed']}
          containerClassName="md:w-40"
        />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={6} />
      </div>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.id}: ${selected.subject}` : ''}
        subtitle={selected ? `${selected.customerName} • Order ${selected.orderId} • ${formatDateTime(selected.createdAt)}` : ''}
        size="lg"
        footer={
          selected && (
            <>
              <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                Close Window
              </Button>
              {selected.status !== 'Closed' && (
                <Button
                  variant="support"
                  size="sm"
                  icon={CheckCircle2}
                  onClick={() => handleUpdateField(selected.id, { status: 'Closed' }, `Query ${selected.id} closed.`)}
                >
                  Close Resolved Query
                </Button>
              )}
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 rounded-xl bg-slate-50 border border-borderline">
              <Select
                label="Assign Support Staff"
                value={selected.assignedTo}
                options={AGENTS}
                onChange={(e) =>
                  handleUpdateField(selected.id, { assignedTo: e.target.value }, `Assigned to ${e.target.value}`)
                }
              />
              <Select
                label="Query Status"
                value={selected.status}
                options={['Open', 'In Progress', 'Pending', 'Resolved', 'Closed']}
                onChange={(e) =>
                  handleUpdateField(selected.id, { status: e.target.value }, `Status changed to ${e.target.value}`)
                }
              />
            </div>

            <div className="p-4 rounded-xl border border-borderline bg-white">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-secondary mb-1">
                Original Complaint ({selected.category})
              </p>
              <p className="text-sm text-ink leading-relaxed">{selected.message}</p>
            </div>

            {/* Conversation replies */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Conversation Thread
              </p>
              <div className="space-y-2 max-h-44 overflow-y-auto pr-1">
                {(selected.replies || []).length === 0 && (
                  <p className="text-xs text-ink-muted italic">No replies sent yet.</p>
                )}
                {(selected.replies || []).map((rep, idx) => (
                  <div
                    key={idx}
                    className={`p-3 rounded-xl text-xs max-w-[85%] ${
                      rep.sender === 'Support'
                        ? 'ml-auto bg-support-light border border-emerald-200 text-support-dark'
                        : 'bg-slate-100 text-ink'
                    }`}
                  >
                    <div className="flex justify-between gap-4 font-semibold mb-1">
                      <span>{rep.sender}</span>
                      <span className="opacity-70">{rep.time}</span>
                    </div>
                    <p>{rep.text}</p>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Type your reply to the customer..."
                  className="flex-1 rounded-xl border border-borderline px-3 py-2 text-xs focus:border-support focus:outline-none focus:ring-2 focus:ring-support/15"
                />
                <Button variant="support" size="sm" icon={Send} onClick={handleReply}>
                  Send Reply
                </Button>
              </div>
            </div>

            {/* Internal notes */}
            <div className="space-y-2 pt-2 border-t border-borderline">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5" /> Internal Notes
              </p>
              <div className="space-y-1.5">
                {(selected.internalNotes || []).map((n, i) => (
                  <div key={i} className="px-3 py-2 rounded-lg bg-amber-50 border border-amber-200/70 text-xs text-ink">
                    {n}
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Add internal note (hidden from customer)..."
                  className="flex-1 rounded-xl border border-borderline px-3 py-2 text-xs focus:border-brand focus:outline-none"
                />
                <Button variant="outline" size="sm" onClick={handleAddNote}>
                  Save Note
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
