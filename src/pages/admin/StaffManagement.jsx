import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  Plus,
  Edit3,
  Power,
  ShieldCheck,
  RefreshCw,
  Copy,
  Check,
  Lock,
  KeyRound,
  AlertCircle,
} from 'lucide-react';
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

const PERM_OPTIONS = [
  'Queries',
  'Tickets',
  'Refund Forward',
  'Refund Approval',
  'Verification Support',
  'Finance',
  'Payments',
  'Reports',
  'Settings',
];

const SUPPORT_DEFAULT_PERMS = ['Queries', 'Tickets', 'Refund Forward', 'Verification Support'];

const generatePermanentStaffId = (portalRole, existingList) => {
  const prefix = portalRole === 'admin' ? 'OXR-ADM' : 'OXR-SUP';
  const existingNums = existingList
    .map((m) => {
      const match = String(m.id || '').match(new RegExp(`^${prefix}-(\\d+)$`));
      return match ? Number(match[1]) : 100;
    })
    .filter((n) => !Number.isNaN(n));
  const nextNum = (existingNums.length > 0 ? Math.max(...existingNums) : 100) + 1;
  return `${prefix}-${String(nextNum).padStart(3, '0')}`;
};

const generateTempPassword = () => {
  const upper = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const lower = 'abcdefghijkmnpqrstuvwxyz';
  const digits = '23456789';
  const symbols = '@#$&!';
  const pick = (str) => str[Math.floor(Math.random() * str.length)];
  const raw = [
    'O',
    'x',
    'r',
    pick(symbols),
    pick(upper),
    pick(lower),
    pick(digits),
    pick(digits),
    pick(upper),
    pick(lower),
    pick(digits),
  ];
  return raw.join('');
};

export default function StaffManagement() {
  const { user } = useAuth();
  const [staff, setStaff] = useState(() => dataService.getCollection('staff'));
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selectedPerms, setSelectedPerms] = useState(SUPPORT_DEFAULT_PERMS);
  const [generatedId, setGeneratedId] = useState('');
  const [generatedPassword, setGeneratedPassword] = useState('');
  const [credentialsCard, setCredentialsCard] = useState(null);
  const [copiedField, setCopiedField] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm();

  const watchedPortalRole = watch('portalRole', 'support');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return staff.filter(
      (s) =>
        !q ||
        s.id?.toLowerCase().includes(q) ||
        s.name.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q)
    );
  }, [staff, search]);

  const copyText = async (label, value) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      toast.success(`${label} copied to clipboard`);
      setTimeout(() => setCopiedField(''), 1800);
    } catch {
      toast.error('Could not copy automatically. Please copy manually.');
    }
  };

  const openCreate = () => {
    const initialRole = 'support';
    const nextId = generatePermanentStaffId(initialRole, staff);
    const nextPwd = generateTempPassword();
    setEditing(null);
    setSelectedPerms(SUPPORT_DEFAULT_PERMS);
    setGeneratedId(nextId);
    setGeneratedPassword(nextPwd);
    reset({
      name: '',
      email: '',
      role: 'Support Executive',
      portalRole: initialRole,
      department: 'Customer Operations',
    });
    setModalOpen(true);
  };

  const handlePortalRoleChange = (e) => {
    if (editing) return;
    const nextRole = e.target.value;
    setGeneratedId(generatePermanentStaffId(nextRole, staff));
    if (nextRole === 'support') {
      setSelectedPerms(SUPPORT_DEFAULT_PERMS);
    }
  };

  const openEdit = (member) => {
    setEditing(member);
    setSelectedPerms(member.permissions || []);
    setGeneratedId(member.id);
    setGeneratedPassword('');
    reset(member);
    setModalOpen(true);
  };

  const togglePerm = (perm) => {
    setSelectedPerms((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm]
    );
  };

  const onSave = (values) => {
    const normalizedEmail = values.email.trim().toLowerCase();

    if (editing) {
      // Permanent ID and portalRole remain locked on edit
      const updated = dataService.updateItem('staff', editing.id, {
        name: values.name.trim(),
        email: normalizedEmail,
        role: values.role.trim(),
        department: values.department?.trim() || editing.department,
        permissions: selectedPerms,
      });
      setStaff(updated);
      dataService.appendAuditLog(
        user?.name,
        `Updated staff profile ${editing.id} (${values.name})`,
        'Staff Management'
      );
      toast.success(`Updated ${values.name}'s profile & permissions.`);
      setModalOpen(false);
      return;
    }

    // Prevent duplicate email
    const emailExists = staff.some((s) => s.email.toLowerCase() === normalizedEmail);
    if (emailExists) {
      toast.error('A staff member with this email already exists.');
      return;
    }

    const newMember = {
      id: generatedId,
      idPermanent: true,
      name: values.name.trim(),
      email: normalizedEmail,
      role: values.role.trim(),
      portalRole: values.portalRole,
      department: values.department?.trim() || 'Customer Operations',
      permissions: selectedPerms,
      status: 'Active',
      tempPassword: generatedPassword,
      customPassword: '',
      mustChangePassword: true,
      passwordChangedOnce: false,
      passwordStatus: 'Pending 1st Login',
      lastActive: 'Never logged in',
      createdAt: new Date().toISOString(),
    };

    const updated = dataService.addItem('staff', newMember);
    setStaff(updated);
    dataService.appendAuditLog(
      user?.name,
      `Created ${values.portalRole} member ${newMember.id} (${newMember.name}) with one-time password`,
      'Staff Management'
    );
    setModalOpen(false);
    setCredentialsCard({
      id: newMember.id,
      name: newMember.name,
      email: newMember.email,
      portalRole: newMember.portalRole,
      tempPassword: generatedPassword,
      isReset: false,
    });
    toast.success(`Permanent ID ${newMember.id} created!`);
  };

  const handleResetTempPassword = (member) => {
    const freshTempPwd = generateTempPassword();
    const updated = dataService.updateItem('staff', member.id, {
      tempPassword: freshTempPwd,
      customPassword: '',
      mustChangePassword: true,
      passwordChangedOnce: false,
      passwordStatus: 'Pending 1st Login',
    });
    setStaff(updated);
    dataService.appendAuditLog(
      user?.name,
      `Issued new one-time temporary password for ${member.id}`,
      'Staff Management'
    );
    setCredentialsCard({
      id: member.id,
      name: member.name,
      email: member.email,
      portalRole: member.portalRole,
      tempPassword: freshTempPwd,
      isReset: true,
    });
    toast.success(`New one-time password issued for ${member.id}.`);
  };

  const toggleActive = (member) => {
    const next = member.status === 'Active' ? 'Inactive' : 'Active';
    setStaff(dataService.updateItem('staff', member.id, { status: next }));
    toast.success(`${member.name} (${member.id}) is now ${next}.`);
  };

  const columns = [
    {
      key: 'id',
      label: 'Permanent ID',
      sortable: true,
      render: (r) => (
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 border border-slate-200 font-mono text-xs font-bold text-ink">
          <Lock className="w-3 h-3 text-ink-secondary shrink-0" />
          {r.id}
        </div>
      ),
    },
    {
      key: 'name',
      label: 'Staff Member',
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.name}</p>
          <p className="text-xs text-ink-secondary">{r.email}</p>
        </div>
      ),
    },
    { key: 'role', label: 'Role', sortable: true },
    {
      key: 'portalRole',
      label: 'Portal',
      render: (r) => (
        <span
          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold uppercase ${
            r.portalRole === 'admin' ? 'bg-navy-50 text-navy' : 'bg-support-light text-support'
          }`}
        >
          {r.portalRole}
        </span>
      ),
    },
    {
      key: 'passwordStatus',
      label: 'Password Setup',
      render: (r) => {
        const pending = r.mustChangePassword === true;
        return (
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${
              pending
                ? 'bg-amber-50 text-amber-700 border-amber-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            {pending ? 'Pending 1st Login' : 'Password Set'}
          </span>
        );
      },
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
    {
      key: 'lastActive',
      label: 'Last Active',
      render: (r) => <span className="text-xs text-ink-secondary">{r.lastActive}</span>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (r) => (
        <div className="flex gap-1.5">
          <Button size="xs" variant="outline" icon={Edit3} onClick={() => openEdit(r)}>
            Edit
          </Button>
          <Button
            size="xs"
            variant="outline"
            icon={KeyRound}
            title="Reset one-time temporary password"
            onClick={() => handleResetTempPassword(r)}
          />
          <Button
            size="xs"
            variant={r.status === 'Active' ? 'warning' : 'support'}
            icon={Power}
            title={r.status === 'Active' ? 'Deactivate member' : 'Activate member'}
            onClick={() => toggleActive(r)}
          />
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Staff & Support Team Management"
        subtitle="Only Administrators can create Support Team accounts. Each member receives an auto-generated permanent ID and a one-time password."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Staff & Support Team' }]}
        actions={
          <Button variant="navy" icon={Plus} onClick={openCreate}>
            Add Support / Staff Member
          </Button>
        }
      />

      <div className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-navy-50 border border-navy-100 text-xs text-navy">
        <Lock className="w-4 h-4 shrink-0 mt-0.5 text-brand" />
        <p>
          <strong>Permanent ID & One-Time Password Policy:</strong> Newly created Support Team
          members receive an auto-generated permanent ID (e.g.{' '}
          <code className="font-mono font-bold">OXR-SUP-101</code>) that cannot be changed. Their
          auto-generated password works once — on first login they must create their own permanent
          password.
        </p>
      </div>

      <div className="card-surface p-4">
        <SearchBar
          value={search}
          onChange={setSearch}
          placeholder="Search permanent ID, staff name, email, or role..."
        />
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={filtered} pageSize={6} />
      </div>

      {/* Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing
            ? `Edit Member: ${editing.name}`
            : `Create ${watchedPortalRole === 'admin' ? 'Admin' : 'Support Team'} Member`
        }
        subtitle={
          editing
            ? 'Permanent ID cannot be modified after account creation.'
            : 'Permanent ID and temporary one-time password are generated automatically.'
        }
        size="lg"
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="navy" size="sm" onClick={handleSubmit(onSave)}>
              {editing ? 'Save Changes' : 'Create Account & Generate ID'}
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          {/* Auto-generated Permanent ID & One-Time Password Box */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-borderline space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-ink flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-brand" />
                  Permanent Staff ID (Locked)
                </label>
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    readOnly
                    value={generatedId}
                    className="w-full rounded-xl border border-borderline bg-white px-3 py-2 font-mono text-sm font-bold text-navy cursor-not-allowed"
                  />
                  <Button
                    type="button"
                    size="xs"
                    variant="outline"
                    icon={copiedField === 'ID' ? Check : Copy}
                    onClick={() => copyText('ID', generatedId)}
                    title="Copy Permanent ID"
                  />
                </div>
                <p className="text-[11px] text-ink-secondary">
                  Auto-assigned &amp; permanent — cannot be changed later.
                </p>
              </div>

              {!editing ? (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-ink flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                    Auto-Generated One-Time Password
                  </label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      readOnly
                      value={generatedPassword}
                      className="w-full rounded-xl border border-amber-200 bg-amber-50/70 px-3 py-2 font-mono text-sm font-bold text-ink"
                    />
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      icon={RefreshCw}
                      onClick={() => {
                        setGeneratedPassword(generateTempPassword());
                        toast.success('Generated a new temporary password.');
                      }}
                      title="Regenerate Password"
                    />
                    <Button
                      type="button"
                      size="xs"
                      variant="outline"
                      icon={copiedField === 'Password' ? Check : Copy}
                      onClick={() => copyText('Password', generatedPassword)}
                      title="Copy Password"
                    />
                  </div>
                  <p className="text-[11px] text-amber-700">
                    Valid for 1st login only — user creates their own password once.
                  </p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-ink">Password Status</label>
                  <div className="rounded-xl border border-borderline bg-white px-3 py-2.5 text-xs flex items-center justify-between">
                    <span className="font-medium text-ink">
                      {editing.mustChangePassword
                        ? 'Pending 1st Login Setup'
                        : 'Permanent Password Created'}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setModalOpen(false);
                        handleResetTempPassword(editing);
                      }}
                      className="text-xs font-semibold text-brand hover:underline"
                    >
                      Reset Temp
                    </button>
                  </div>
                  <p className="text-[11px] text-ink-secondary">
                    Resetting issues a new one-time password only; ID stays permanent.
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Full Name"
              placeholder="e.g. Karthik Nair"
              error={errors.name?.message}
              {...register('name', { required: 'Full name is required' })}
            />
            <Input
              label="Email Address"
              type="email"
              placeholder="karthik.support@oxro.com"
              error={errors.email?.message}
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter valid email' },
              })}
            />
            <Input
              label="Job Title / Role"
              error={errors.role?.message}
              {...register('role', { required: 'Role title is required' })}
            />
            <Select
              label="Portal Access"
              disabled={Boolean(editing)}
              options={[
                { value: 'support', label: 'Support Portal' },
                { value: 'admin', label: 'Admin Portal' },
              ]}
              {...register('portalRole', { onChange: handlePortalRoleChange })}
            />
            <Input
              label="Department"
              {...register('department')}
              containerClassName="sm:col-span-2"
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-borderline">
            <p className="text-xs font-semibold uppercase tracking-wider text-ink-secondary flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-brand" /> Assigned Permissions
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PERM_OPTIONS.map((perm) => (
                <label
                  key={perm}
                  className="flex items-center gap-2 p-2.5 rounded-xl border border-borderline bg-slate-50/70 text-xs font-medium cursor-pointer hover:bg-slate-100"
                >
                  <input
                    type="checkbox"
                    checked={selectedPerms.includes(perm)}
                    onChange={() => togglePerm(perm)}
                    className="rounded border-borderline text-navy focus:ring-navy"
                  />
                  {perm}
                </label>
              ))}
            </div>
          </div>
        </form>
      </Modal>

      {/* One-Time Credentials Handoff Modal */}
      <Modal
        isOpen={Boolean(credentialsCard)}
        onClose={() => setCredentialsCard(null)}
        title={
          credentialsCard?.isReset
            ? 'New One-Time Password Issued'
            : 'Support Member Credentials Ready'
        }
        subtitle="Share these login credentials securely with the team member. This temporary password is only shown here."
        size="md"
        footer={
          <>
            <Button
              variant="outline"
              size="sm"
              icon={copiedField === 'All' ? Check : Copy}
              onClick={() =>
                copyText(
                  'All',
                  `Oxro ${credentialsCard.portalRole === 'admin' ? 'Admin' : 'Support'} Login\nPermanent ID: ${credentialsCard.id}\nEmail: ${credentialsCard.email}\nOne-Time Password: ${credentialsCard.tempPassword}\nNote: You will be prompted to create your permanent password on first login.`
                )
              }
            >
              Copy All Credentials
            </Button>
            <Button variant="navy" size="sm" onClick={() => setCredentialsCard(null)}>
              Done
            </Button>
          </>
        }
      >
        {credentialsCard && (
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-slate-50 border border-borderline space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-ink-secondary">Member Name</span>
                <span className="font-semibold text-ink">{credentialsCard.name}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-borderline">
                <span className="text-ink-secondary">Permanent ID (Never Changes)</span>
                <code className="px-2.5 py-1 rounded-lg bg-white border border-borderline font-mono font-bold text-navy">
                  {credentialsCard.id}
                </code>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-borderline">
                <span className="text-ink-secondary">Email</span>
                <span className="font-medium text-ink">{credentialsCard.email}</span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-borderline">
                <span className="text-ink-secondary">One-Time Password</span>
                <code className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 font-mono font-bold text-amber-800">
                  {credentialsCard.tempPassword}
                </code>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
              <p>
                On their first login using <strong>{credentialsCard.id}</strong> (or email) and this
                temporary password, they will be asked to <strong>create their own password once</strong>.
                After that, the temporary password is permanently invalidated.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
