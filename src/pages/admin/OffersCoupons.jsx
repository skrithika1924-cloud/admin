import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Edit3, Trash2, Tag, Shuffle, Power } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal, { ConfirmDialog } from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import { dataService } from '../../services/dataService';
import { formatCurrency, formatDate, generateId } from '../../utils/formatters';

export default function AdminOffersCoupons() {
  const [offers, setOffers] = useState(() => dataService.getCollection('offers'));
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return offers.filter(
      (o) => !q || o.code.toLowerCase().includes(q) || o.title.toLowerCase().includes(q)
    );
  }, [offers, search]);

  const openCreate = () => {
    setEditing(null);
    reset({
      code: '',
      title: '',
      type: 'Percentage',
      value: 20,
      minOrder: 399,
      maxDiscount: 150,
      usageLimit: 1000,
      expiryDate: '2027-03-31',
      banner: '',
      description: '',
      status: 'Active',
    });
    setModalOpen(true);
  };

  const openEdit = (offer) => {
    setEditing(offer);
    reset(offer);
    setModalOpen(true);
  };

  const generateCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = 'QB';
    for (let i = 0; i < 6; i += 1) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
    setValue('code', code);
  };

  const onSave = (values) => {
    const payload = {
      ...values,
      code: values.code.toUpperCase().trim(),
      value: Number(values.value),
      minOrder: Number(values.minOrder),
      maxDiscount: Number(values.maxDiscount),
      usageLimit: Number(values.usageLimit),
    };
    if (editing) {
      const updated = dataService.updateItem('offers', editing.id, payload);
      setOffers(updated);
      toast.success(`Offer ${payload.code} updated!`);
    } else {
      const updated = dataService.addItem('offers', {
        id: generateId('OFR'),
        usedCount: 0,
        ...payload,
      });
      setOffers(updated);
      toast.success(`Offer ${payload.code} created!`);
    }
    setModalOpen(false);
  };

  const toggleStatus = (offer) => {
    const next = offer.status === 'Active' ? 'Inactive' : 'Active';
    setOffers(dataService.updateItem('offers', offer.id, { status: next }));
    toast.success(`${offer.code} is now ${next}.`);
  };

  const handleConfirmDelete = () => {
    if (!deleteTarget) return;
    setOffers(dataService.deleteItem('offers', deleteTarget.id));
    toast.success(`Deleted offer ${deleteTarget.code}.`);
    setDeleteTarget(null);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Offers & Coupons"
        subtitle="Create, configure, toggle, and manage promotional discounts and coupon campaigns."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Offers & Coupons' }]}
        actions={
          <Button variant="navy" icon={Plus} onClick={openCreate}>
            Create Offer
          </Button>
        }
      />

      <div className="card-surface p-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search coupon code or title..." />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filtered.map((o) => (
          <div key={o.id} className="card-surface p-5 flex flex-col justify-between gap-4 hover:shadow-cardHover transition">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-navy-50 text-navy font-mono font-bold text-sm border border-dashed border-brand/40">
                  <Tag className="w-3.5 h-3.5 text-brand" /> {o.code}
                </span>
                <StatusBadge status={o.status} />
              </div>
              <div>
                <h3 className="text-base font-bold text-ink">{o.title}</h3>
                <p className="text-xs text-brand font-medium mt-0.5">{o.banner}</p>
                <p className="text-xs text-ink-secondary mt-1.5">{o.description}</p>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-borderline">
                <p><span className="text-ink-muted">Discount:</span> <strong>{o.type === 'Percentage' ? `${o.value}%` : formatCurrency(o.value)}</strong></p>
                <p><span className="text-ink-muted">Min Order:</span> <strong>{formatCurrency(o.minOrder)}</strong></p>
                <p><span className="text-ink-muted">Max Cap:</span> <strong>{formatCurrency(o.maxDiscount)}</strong></p>
                <p><span className="text-ink-muted">Expires:</span> <strong>{formatDate(o.expiryDate)}</strong></p>
              </div>
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] text-ink-secondary">
                  <span>Usage Progress</span>
                  <span>{o.usedCount} / {o.usageLimit}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-brand rounded-full"
                    style={{ width: `${Math.min(100, (o.usedCount / Math.max(1, o.usageLimit)) * 100)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 border-t border-borderline">
              <Button size="xs" variant="outline" icon={Edit3} onClick={() => openEdit(o)} className="flex-1">
                Edit
              </Button>
              <Button
                size="xs"
                variant={o.status === 'Active' ? 'warning' : 'support'}
                icon={Power}
                onClick={() => toggleStatus(o)}
              >
                {o.status === 'Active' ? 'Pause' : 'Activate'}
              </Button>
              <Button size="xs" variant="danger" icon={Trash2} onClick={() => setDeleteTarget(o)} />
            </div>
          </div>
        ))}
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit Offer ${editing.code}` : 'Create New Offer'}
        size="lg"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="navy" size="sm" onClick={handleSubmit(onSave)}>
              {editing ? 'Save Changes' : 'Create Offer'}
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <div className="flex gap-2 items-end">
            <Input
              label="Coupon Code"
              placeholder="FEAST25"
              error={errors.code?.message}
              containerClassName="flex-1"
              {...register('code', { required: 'Coupon code is required' })}
            />
            <Button variant="outline" size="md" icon={Shuffle} onClick={generateCode}>
              Generate
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input label="Offer Title" error={errors.title?.message} {...register('title', { required: 'Required' })} />
            <Input label="Promotional Banner Text" {...register('banner')} />
            <Select label="Discount Type" options={['Percentage', 'Fixed']} {...register('type')} />
            <Input label="Discount Value (% or ₹)" type="number" {...register('value', { required: true, min: 1 })} />
            <Input label="Minimum Order Amount (₹)" type="number" {...register('minOrder')} />
            <Input label="Maximum Discount (₹)" type="number" {...register('maxDiscount')} />
            <Input label="Usage Limit" type="number" {...register('usageLimit')} />
            <Input label="Expiry Date" type="date" {...register('expiryDate')} />
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-ink">Description & Terms</label>
            <textarea
              rows={2}
              className="w-full rounded-xl border border-borderline p-3 text-sm focus:border-brand focus:outline-none"
              {...register('description')}
            />
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Offer?"
        message={`Permanently delete coupon code ${deleteTarget?.code}? Customers will no longer be able to redeem it.`}
        confirmLabel="Delete Offer"
      />
    </div>
  );
}
