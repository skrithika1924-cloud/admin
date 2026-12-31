import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Bell, Send, Clock, Plus } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import StatusBadge from '../../components/common/StatusBadge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import DataTable from '../../components/common/DataTable';
import { dataService } from '../../services/dataService';
import { generateId } from '../../utils/formatters';

export default function NotificationManagement() {
  const [notifications, setNotifications] = useState(() =>
    dataService.getCollection('notifications')
  );
  const [createOpen, setCreateOpen] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      title: '',
      message: '',
      channel: 'Push',
      audience: 'All Customers',
      scheduledFor: '',
    },
  });

  const onCreate = (values) => {
    const isScheduled = Boolean(values.scheduledFor);
    const updated = dataService.addItem('notifications', {
      id: generateId('NTF'),
      ...values,
      status: isScheduled ? 'Scheduled' : 'Sent',
      scheduledFor: values.scheduledFor || 'Sent immediately',
      reach:
        values.audience === 'All Customers'
          ? 12450
          : values.audience === 'Delivery Partners'
            ? 620
            : 185,
    });
    setNotifications(updated);
    reset();
    setCreateOpen(false);
    toast.success(isScheduled ? 'Notification scheduled!' : 'Broadcast notification sent!');
  };

  const columns = [
    {
      key: 'title',
      label: 'Notification',
      render: (r) => (
        <div>
          <p className="font-semibold text-ink">{r.title}</p>
          <p className="text-xs text-ink-secondary max-w-[260px] truncate">{r.message}</p>
        </div>
      ),
    },
    { key: 'channel', label: 'Channel', sortable: true },
    { key: 'audience', label: 'Audience' },
    {
      key: 'reach',
      label: 'Reach',
      sortable: true,
      render: (r) => <span className="font-medium text-ink">{r.reach.toLocaleString('en-IN')}</span>,
    },
    {
      key: 'scheduledFor',
      label: 'Schedule / Sent',
      render: (r) => <span className="text-xs text-ink-secondary">{r.scheduledFor}</span>,
    },
    { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notification Management"
        subtitle="Send push, SMS, email, and promotional alerts to customers, restaurants, or delivery partners."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Notifications' }]}
        actions={
          <Button variant="navy" icon={Plus} onClick={() => setCreateOpen(true)}>
            Create Notification
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card-surface p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-brand-light text-brand flex items-center justify-center"><Bell className="w-5 h-5" /></div>
          <div>
            <p className="text-xs text-ink-secondary">Total Campaigns</p>
            <p className="text-2xl font-bold text-ink">{notifications.length}</p>
          </div>
        </div>
        <div className="card-surface p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-support-light text-support flex items-center justify-center"><Send className="w-5 h-5" /></div>
          <div>
            <p className="text-xs text-ink-secondary">Sent Immediately</p>
            <p className="text-2xl font-bold text-ink">{notifications.filter((n) => n.status === 'Sent').length}</p>
          </div>
        </div>
        <div className="card-surface p-5 flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center"><Clock className="w-5 h-5" /></div>
          <div>
            <p className="text-xs text-ink-secondary">Scheduled</p>
            <p className="text-2xl font-bold text-ink">{notifications.filter((n) => n.status === 'Scheduled').length}</p>
          </div>
        </div>
      </div>

      <div className="card-surface overflow-hidden">
        <DataTable columns={columns} data={notifications} pageSize={6} />
      </div>

      <Modal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Compose Broadcast Notification"
        subtitle="Leave schedule blank to send immediately."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button variant="navy" size="sm" icon={Send} onClick={handleSubmit(onCreate)}>
              Send / Schedule
            </Button>
          </>
        }
      >
        <form className="space-y-4">
          <Input
            label="Notification Title"
            placeholder="e.g. Weekend Feast 25% Off!"
            error={errors.title?.message}
            {...register('title', { required: 'Title is required' })}
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Select label="Channel" options={['Push', 'SMS', 'Email', 'Promotional Alert']} {...register('channel')} />
            <Select label="Target Audience" options={['All Customers', 'Restaurants', 'Delivery Partners']} {...register('audience')} />
          </div>
          <Input label="Schedule Date & Time (Optional)" type="datetime-local" {...register('scheduledFor')} />
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-ink">Message Body *</label>
            <textarea
              rows={3}
              className="w-full rounded-xl border border-borderline p-3 text-sm focus:border-brand focus:outline-none"
              placeholder="Write your alert content..."
              {...register('message', { required: 'Message is required' })}
            />
            {errors.message && <p className="text-xs text-status-danger">{errors.message.message}</p>}
          </div>
        </form>
      </Modal>
    </div>
  );
}
