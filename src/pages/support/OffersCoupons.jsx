import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import { Eye, Lock, Tag, AlertCircle } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import { dataService } from '../../services/dataService';
import { formatCurrency, formatDate, generateId } from '../../utils/formatters';

export default function SupportOffersCoupons() {
  const [offers] = useState(() => dataService.getCollection('offers'));
  const [search, setSearch] = useState('');
  const [tab, setTab] = useState('Active');
  const [selected, setSelected] = useState(null);
  const [complaintOrder, setComplaintOrder] = useState('');
  const [complaintNote, setComplaintNote] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return offers.filter((o) => {
      const mTab = tab === 'All' || o.status === tab;
      const mSearch =
        !q ||
        o.code.toLowerCase().includes(q) ||
        o.title.toLowerCase().includes(q);
      return mTab && mSearch;
    });
  }, [offers, tab, search]);

  const handleLogComplaint = () => {
    if (!complaintOrder.trim() || !complaintNote.trim() || !selected) {
      toast.error('Please enter Order ID and complaint details.');
      return;
    }
    dataService.addItem('tickets', {
      id: generateId('TKT'),
      title: `Coupon issue (${selected.code}) — ${complaintOrder.trim()}`,
      customerName: 'Reported via Offers',
      orderId: complaintOrder.trim(),
      category: 'Offers',
      priority: 'Medium',
      status: 'Open',
      assignedTo: 'Ananya Sharma',
      createdAt: new Date().toISOString(),
      comments: [complaintNote.trim()],
      history: ['Logged from Support Offers & Coupons module'],
    });
    setComplaintOrder('');
    setComplaintNote('');
    setSelected(null);
    toast.success('Coupon complaint ticket created!');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Offers & Coupons"
        subtitle="Read-only lookup for active & expired coupon terms to resolve customer offer complaints."
        breadcrumbs={[{ label: 'Support', to: '/support/dashboard' }, { label: 'Offers & Coupons' }]}
      />

      <div className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-slate-100 border border-borderline text-xs text-ink-secondary">
        <Lock className="w-4 h-4 text-ink shrink-0" />
        <span>
          <strong>Read-Only Access:</strong> Only Administrators can create, edit, or delete
          promotional offers. You can verify eligibility and log coupon complaints here.
        </span>
      </div>

      <div className="card-surface p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search coupon code (e.g. WELCOME100, FEAST25)..."
        />
        <div className="flex gap-1.5 w-full sm:w-auto">
          {['All', 'Active', 'Expired', 'Inactive'].map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`px-3 py-2 rounded-xl text-xs font-semibold transition border ${
                tab === t
                  ? 'bg-support text-white border-support'
                  : 'bg-white text-ink-secondary border-borderline hover:bg-slate-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card-surface">
          <EmptyState icon={Tag} title="No coupons match your search" />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((offer) => (
            <div
              key={offer.id}
              className="card-surface p-5 flex flex-col justify-between gap-4 hover:shadow-cardHover transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-support-light text-support font-mono font-bold text-sm border border-dashed border-support/50">
                    <Tag className="w-3.5 h-3.5" />
                    {offer.code}
                  </span>
                  <StatusBadge status={offer.status} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-ink">{offer.title}</h3>
                  <p className="text-xs text-ink-secondary mt-1 leading-relaxed">
                    {offer.description}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-borderline">
                  <div>
                    <p className="text-ink-muted">Discount</p>
                    <p className="font-semibold text-ink">
                      {offer.type === 'Percentage'
                        ? `${offer.value}% (max ${formatCurrency(offer.maxDiscount)})`
                        : formatCurrency(offer.value)}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-muted">Min Order</p>
                    <p className="font-semibold text-ink">{formatCurrency(offer.minOrder)}</p>
                  </div>
                  <div>
                    <p className="text-ink-muted">Usage</p>
                    <p className="font-semibold text-ink">
                      {offer.usedCount} / {offer.usageLimit}
                    </p>
                  </div>
                  <div>
                    <p className="text-ink-muted">Expires</p>
                    <p className="font-semibold text-ink">{formatDate(offer.expiryDate)}</p>
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                icon={Eye}
                onClick={() => setSelected(offer)}
                className="w-full"
              >
                View Details & Handle Complaint
              </Button>
            </div>
          ))}
        </div>
      )}

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `Coupon: ${selected.code}` : ''}
        subtitle={selected?.title}
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setSelected(null)}>
              Close
            </Button>
            <Button variant="support" size="sm" icon={AlertCircle} onClick={handleLogComplaint}>
              Log Complaint Ticket
            </Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-50 border border-borderline text-xs space-y-1.5">
              <p><strong>Banner:</strong> {selected.banner}</p>
              <p><strong>Terms:</strong> {selected.description}</p>
              <p><strong>Minimum Order:</strong> {formatCurrency(selected.minOrder)}</p>
              <p><strong>Maximum Discount:</strong> {formatCurrency(selected.maxDiscount)}</p>
              <p><strong>Valid Until:</strong> {formatDate(selected.expiryDate)}</p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-borderline">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Log Customer Coupon Complaint
              </p>
              <input
                value={complaintOrder}
                onChange={(e) => setComplaintOrder(e.target.value)}
                placeholder="Order ID (e.g. ORD-9081)"
                className="w-full rounded-xl border border-borderline px-3 py-2 text-xs focus:border-support focus:outline-none"
              />
              <textarea
                rows={3}
                value={complaintNote}
                onChange={(e) => setComplaintNote(e.target.value)}
                placeholder="Describe why the coupon failed or what discount was expected..."
                className="w-full rounded-xl border border-borderline p-3 text-xs focus:border-support focus:outline-none"
              />
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
