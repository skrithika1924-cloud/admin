import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Plus, Eye, CheckCircle2, XCircle, Award, Star } from 'lucide-react';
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
import { formatCurrency, generateId } from '../../utils/formatters';

export default function DeliveryPartnerManagement() {
  const { user } = useAuth();
  const [partners, setPartners] = useState(() =>
    dataService.getCollection('deliveryPartners')
  );
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const [bonusAmount, setBonusAmount] = useState('');
  const [penaltyAmount, setPenaltyAmount] = useState('');

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      name: '',
      phone: '',
      email: '',
      city: '',
      vehicleType: 'Motorcycle',
      vehicleNo: '',
      licenseNo: '',
      bankName: '',
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return partners.filter((p) => {
      const mSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.vehicleNo.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q);
      const mStatus = statusFilter === 'All' || p.status === statusFilter;
      return mSearch && mStatus;
    });
  }, [partners, search, statusFilter]);

  const onAdd = (values) => {
    const id = generateId('DP');
    const updated = dataService.addItem('deliveryPartners', {
      id,
      ...values,
      bankAccount: 'XXXX-XXXX-0000',
      status: 'Pending',
      kycStatus: 'Under Review',
      availability: 'Offline',
      deliveries: 0,
      rating: 0,
      earnings: 0,
      incentives: 0,
      penalties: 0,
      onTimeRate: 0,
      joinedAt: new Date().toISOString().slice(0, 10),
    });
    setPartners(updated);
    reset();
    setAddOpen(false);
    toast.success(`Delivery partner ${values.name} added for KYC approval.`);
  };

  const updatePartner = (id, patch, msg) => {
    const updated = dataService.updateItem('deliveryPartners', id, patch);
    setPartners(updated);
    if (selected?.id === id) setSelected(updated.find((x) => x.id === id));
    dataService.appendAuditLog(user?.name, `${msg} (${id})`, 'Delivery Partners');
    toast.success(msg);
  };

  const handleApplyAdjustment = (type) => {
    if (!selected) return;
    const val = Number(type === 'incentive' ? bonusAmount : penaltyAmount);
    if (!val || val <= 0) {
      toast.error('Enter a valid positive amount.');
      return;
    }
    const patch =
      type === 'incentive'
        ? { incentives: (selected.incentives || 0) + val }
        : { penalties: (selected.penalties || 0) + val };
    updatePartner(
      selected.id,
      patch,
      `Applied ${formatCurrency(val)} ${type} to ${selected.name}`
    );
    setBonusAmount('');
    setPenaltyAmount('');
  };

  const columns = [
    {
      key: 'name',
      label: 'Partner',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.name}</p>
          <p className="text-xs text-ink-secondary">{r.id} • {r.city}</p>
        </div>
      ),
    },
    {
      key: 'vehicleType',
      label: 'Vehicle',
      render: (r) => (
        <div className="text-xs">
          <p className="font-medium text-ink">{r.vehicleType}</p>
          <p className="text-ink-secondary font-mono">{r.vehicleNo}</p>
        </div>
      ),
    },
    {
      key: 'deliveries',
      label: 'Trips',
      sortable: true,
      render: (r) => <span className="font-medium">{r.deliveries}</span>,
    },
    {
      key: 'rating',
      label: 'Rating',
      sortable: true,
      render: (r) =>
        r.rating > 0 ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" /> {r.rating}
          </span>
        ) : (
          <span className="text-xs text-ink-muted">New</span>
        ),
    },
    {
      key: 'earnings',
      label: 'Earnings',
      sortable: true,
      render: (r) => <span className="font-semibold text-ink">{formatCurrency(r.earnings)}</span>,
    },
    { key: 'availability', label: 'Live', render: (r) => <StatusBadge status={r.availability} /> },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <Button size="xs" variant="outline" icon={Eye} onClick={() => setSelected(r)}>
          Details
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Delivery Partner Management"
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Delivery Partners' }]}
        actions={
          <Button variant="navy" icon={Plus} onClick={() => setAddOpen(true)}>
            Add Delivery Partner
          </Button>
        }
      />

      <div className="card-surface p-4 flex flex-col sm:flex-row gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search rider name, city, or vehicle number..." />
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          options={['All', 'Active', 'Pending', 'Inactive']}
          containerClassName="sm:w-44"
        />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={6} />
      </div>

      {/* Partner Detail Modal */}
      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.name} (${selected.id})` : ''}
        subtitle={selected ? `${selected.vehicleType} • ${selected.vehicleNo} • ${selected.city}` : ''}
        size="lg"
        footer={
          selected && (
            <>
              <Button
                variant="danger"
                size="sm"
                icon={XCircle}
                onClick={() =>
                  updatePartner(
                    selected.id,
                    { status: 'Inactive', kycStatus: 'Rejected', availability: 'Offline' },
                    'Delivery partner deactivated'
                  )
                }
              >
                Reject / Deactivate
              </Button>
              <Button
                variant="support"
                size="sm"
                icon={CheckCircle2}
                onClick={() =>
                  updatePartner(
                    selected.id,
                    { status: 'Active', kycStatus: 'Approved' },
                    'Delivery partner approved & active'
                  )
                }
              >
                Approve & Activate
              </Button>
            </>
          )
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                <p className="font-semibold uppercase tracking-wider text-ink-secondary text-[10px]">Personal & KYC</p>
                <p><strong>Phone:</strong> {selected.phone}</p>
                <p><strong>Email:</strong> {selected.email}</p>
                <p><strong>License:</strong> {selected.licenseNo}</p>
                <div className="pt-1"><StatusBadge status={selected.kycStatus} /></div>
              </div>
              <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline space-y-1">
                <p className="font-semibold uppercase tracking-wider text-ink-secondary text-[10px]">Bank & Performance</p>
                <p><strong>Bank:</strong> {selected.bankName}</p>
                <p><strong>Account:</strong> {selected.bankAccount}</p>
                <p><strong>On-Time Rate:</strong> {selected.onTimeRate}%</p>
                <p><strong>Completed Deliveries:</strong> {selected.deliveries}</p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="p-3 rounded-xl border border-borderline">
                <p className="text-xs text-ink-secondary">Base Earnings</p>
                <p className="text-lg font-bold text-ink">{formatCurrency(selected.earnings)}</p>
              </div>
              <div className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40">
                <p className="text-xs text-emerald-700">Incentives</p>
                <p className="text-lg font-bold text-emerald-700">{formatCurrency(selected.incentives)}</p>
              </div>
              <div className="p-3 rounded-xl border border-red-200 bg-red-50/40">
                <p className="text-xs text-red-700">Penalties</p>
                <p className="text-lg font-bold text-red-700">{formatCurrency(selected.penalties)}</p>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-borderline grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex gap-2 items-end">
                <Input
                  label="Add Incentive (₹)"
                  type="number"
                  value={bonusAmount}
                  onChange={(e) => setBonusAmount(e.target.value)}
                  placeholder="500"
                  containerClassName="flex-1"
                />
                <Button size="sm" variant="support" icon={Award} onClick={() => handleApplyAdjustment('incentive')}>
                  Credit
                </Button>
              </div>
              <div className="flex gap-2 items-end">
                <Input
                  label="Apply Penalty (₹)"
                  type="number"
                  value={penaltyAmount}
                  onChange={(e) => setPenaltyAmount(e.target.value)}
                  placeholder="150"
                  containerClassName="flex-1"
                />
                <Button size="sm" variant="danger" onClick={() => handleApplyAdjustment('penalty')}>
                  Deduct
                </Button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Add Partner Modal */}
      <Modal
        isOpen={addOpen}
        onClose={() => setAddOpen(false)}
        title="Register Delivery Partner"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button variant="navy" size="sm" onClick={handleSubmit(onAdd)}>Register Partner</Button>
          </>
        }
      >
        <form className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <Input label="Full Name" error={errors.name?.message} {...register('name', { required: 'Required' })} />
          <Input label="Phone" error={errors.phone?.message} {...register('phone', { required: 'Required' })} />
          <Input label="Email" type="email" {...register('email', { required: 'Required' })} />
          <Input label="City" {...register('city', { required: 'Required' })} />
          <Select label="Vehicle Type" options={['Motorcycle', 'Scooter', 'Electric Scooter', 'Bicycle']} {...register('vehicleType')} />
          <Input label="Vehicle Number" {...register('vehicleNo', { required: 'Required' })} />
          <Input label="License Number" {...register('licenseNo', { required: 'Required' })} />
          <Input label="Bank Name" {...register('bankName', { required: 'Required' })} />
        </form>
      </Modal>
    </div>
  );
}
