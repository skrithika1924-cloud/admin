import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Eye, Send, ShieldAlert, FileCheck2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { formatDateTime } from '../../utils/formatters';

export default function Verification() {
  const { user } = useAuth();
  const [items, setItems] = useState(() => dataService.getCollection('verifications'));
  const [typeFilter, setTypeFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [notesInput, setNotesInput] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      const mType = typeFilter === 'All' || it.type === typeFilter;
      const mSearch =
        !q ||
        it.entityName.toLowerCase().includes(q) ||
        it.id.toLowerCase().includes(q) ||
        it.city.toLowerCase().includes(q);
      return mType && mSearch;
    });
  }, [items, typeFilter, search]);

  const handleOpen = (row) => {
    setSelected(row);
    setNotesInput(row.notes || '');
  };

  const handleSaveNotes = () => {
    if (!selected) return;
    const updated = dataService.updateItem('verifications', selected.id, {
      notes: notesInput,
      updatedAt: new Date().toISOString(),
    });
    setItems(updated);
    setSelected(updated.find((x) => x.id === selected.id));
    toast.success('Assistance notes updated.');
  };

  const handleForward = (row) => {
    const target = row || selected;
    if (!target) return;
    const updated = dataService.updateItem('verifications', target.id, {
      forwardedToAdmin: true,
      status: 'Forwarded to Admin',
      updatedAt: new Date().toISOString(),
    });
    setItems(updated);
    if (selected?.id === target.id) {
      setSelected(updated.find((x) => x.id === target.id));
    }
    dataService.appendAuditLog(
      user?.name,
      `Forwarded KYC ${target.id} (${target.entityName}) to Admin`,
      'Verification Support'
    );
    toast.success(`${target.entityName} forwarded to Admin for KYC approval.`);
  };

  const tabs = ['All', 'Customer Verification', 'Restaurant KYC', 'Delivery Partner KYC'];

  const columns = [
    {
      key: 'id',
      label: 'Case ID',
      sortable: true,
      render: (r) => <span className="font-semibold text-ink">{r.id}</span>,
    },
    {
      key: 'entityName',
      label: 'Applicant / Entity',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-ink">{r.entityName}</p>
          <p className="text-xs text-ink-secondary">{r.entityId} • {r.city}</p>
        </div>
      ),
    },
    { key: 'type', label: 'Verification Type', sortable: true },
    {
      key: 'issue',
      label: 'Issue Summary',
      render: (r) => <p className="text-xs text-ink-secondary max-w-[230px] truncate">{r.issue}</p>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: 'updatedAt',
      label: 'Last Updated',
      render: (r) => <span className="text-xs text-ink-secondary">{formatDateTime(r.updatedAt)}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-1.5">
          <Button size="xs" variant="outline" icon={Eye} onClick={() => handleOpen(r)}>
            Inspect
          </Button>
          {!r.forwardedToAdmin && (
            <Button size="xs" variant="support" icon={Send} onClick={() => handleForward(r)}>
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
        title="Verification Support"
        subtitle="Assist customers, restaurants, and delivery partners with KYC document issues."
        breadcrumbs={[{ label: 'Support', to: '/support/dashboard' }, { label: 'Verification' }]}
      />

      <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
        <p>
          <strong>Support Boundary:</strong> You can verify document completeness and assist
          applicants, then forward verified files to the Admin Panel. Final KYC approval is
          restricted to Administrators.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setTypeFilter(tab)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition border ${
              typeFilter === tab
                ? 'bg-support text-white border-support shadow-sm'
                : 'bg-white text-ink-secondary border-borderline hover:bg-slate-50'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="card-surface p-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by entity name, ID, or city..." />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={6} />
      </div>

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.entityName} (${selected.id})` : ''}
        subtitle={selected ? `${selected.type} • ${selected.city}` : ''}
        footer={
          selected && (
            <>
              <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
                Close
              </Button>
              <Button variant="primary" size="sm" onClick={handleSaveNotes}>
                Save Notes
              </Button>
              {!selected.forwardedToAdmin && (
                <Button variant="support" size="sm" icon={Send} onClick={() => handleForward(selected)}>
                  Forward to Admin
                </Button>
              )}
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary mb-2">
                Submitted Documents
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selected.documents.map((doc) => (
                  <div
                    key={doc}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-borderline text-xs font-medium text-ink"
                  >
                    <FileCheck2 className="w-4 h-4 text-support shrink-0" />
                    {doc}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-red-50/60 border border-red-100 text-xs">
              <p className="font-semibold text-ink mb-0.5">Tracked Issue</p>
              <p className="text-ink-secondary">{selected.issue}</p>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-ink">Support Assistance Notes</label>
              <textarea
                rows={3}
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                className="w-full rounded-xl border border-borderline p-3 text-xs focus:border-support focus:outline-none focus:ring-2 focus:ring-support/15"
                placeholder="Document follow-up call outcomes, blurry scans, etc."
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
