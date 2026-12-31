import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import {
  Lock,
  Shield,
  Monitor,
  History,
  Database,
  RefreshCw,
  LogOut,
  Save,
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { ConfirmDialog } from '../../components/common/Modal';
import { dataService } from '../../services/dataService';
import { authService } from '../../services/authService';
import { API_BASE_URL } from '../../services/api';

export default function SecuritySettings() {
  const [sessions, setSessions] = useState(() => dataService.getCollection('sessions'));
  const [auditLogs] = useState(() => dataService.getCollection('auditLogs'));
  const [twoFA, setTwoFA] = useState(true);
  const [ipRestrict, setIpRestrict] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);
  const [resetConfirm, setResetConfirm] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  const onChangePassword = async (vals) => {
    if (vals.newPassword !== vals.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }
    try {
      await authService.changePassword(vals);
      toast.success('Admin password updated successfully!');
      reset();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const revokeSession = (id) => {
    const updated = sessions.filter((s) => s.id !== id);
    setSessions(updated);
    dataService.setCollection('sessions', updated);
    toast.success('Session revoked.');
  };

  const handleResetDemo = () => {
    dataService.resetDemoData();
    setResetConfirm(false);
    toast.success('Demo dataset reset to defaults. Refreshing...');
    setTimeout(() => window.location.reload(), 600);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Security & Settings"
        subtitle="Manage login security, passwords, active sessions, audit logs, backups, and API configuration."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Security & Settings' }]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Login Security & Password */}
        <div className="lg:col-span-6 space-y-5">
          <div className="card-surface p-6 space-y-4">
            <h3 className="text-base font-semibold text-ink flex items-center gap-2">
              <Shield className="w-4 h-4 text-navy" /> Login Security Controls
            </h3>
            <div className="space-y-3 text-sm">
              {[
                { label: 'Two-Factor Authentication (2FA)', desc: 'Require OTP verification for admin logins', value: twoFA, setter: setTwoFA },
                { label: 'IP Allowlist Enforcement', desc: 'Restrict admin access to approved office IPs', value: ipRestrict, setter: setIpRestrict },
                { label: 'Automated Daily DB Backup', desc: 'Snapshot MongoDB collections every 24 hours', value: autoBackup, setter: setAutoBackup },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between gap-4 p-3 rounded-xl bg-slate-50 border border-borderline">
                  <div>
                    <p className="font-semibold text-ink text-xs">{item.label}</p>
                    <p className="text-[11px] text-ink-secondary">{item.desc}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      item.setter((v) => !v);
                      toast.success(`${item.label} ${!item.value ? 'enabled' : 'disabled'}.`);
                    }}
                    className={`w-11 h-6 rounded-full transition relative shrink-0 ${
                      item.value ? 'bg-support' : 'bg-slate-300'
                    }`}
                  >
                    <span
                      className={`w-4 h-4 bg-white rounded-full shadow absolute top-1 transition-all ${
                        item.value ? 'left-6' : 'left-1'
                      }`}
                    />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-6 space-y-4">
            <h3 className="text-base font-semibold text-ink flex items-center gap-2">
              <Lock className="w-4 h-4 text-brand" /> Change Password
            </h3>
            <form onSubmit={handleSubmit(onChangePassword)} className="space-y-3.5">
              <Input
                label="Current Password"
                type="password"
                error={errors.currentPassword?.message}
                {...register('currentPassword', { required: 'Required' })}
              />
              <Input
                label="New Password"
                type="password"
                error={errors.newPassword?.message}
                {...register('newPassword', { required: 'Required', minLength: { value: 8, message: 'Min 8 characters' } })}
              />
              <Input
                label="Confirm New Password"
                type="password"
                error={errors.confirmPassword?.message}
                {...register('confirmPassword', { required: 'Required' })}
              />
              <Button type="submit" variant="navy" icon={Save}>
                Update Password
              </Button>
            </form>
          </div>
        </div>

        {/* Sessions, App Config & Backup */}
        <div className="lg:col-span-6 space-y-5">
          <div className="card-surface p-6 space-y-4">
            <h3 className="text-base font-semibold text-ink flex items-center gap-2">
              <Monitor className="w-4 h-4 text-navy" /> Active Sessions
            </h3>
            <div className="space-y-2.5">
              {sessions.map((s) => (
                <div key={s.id} className="flex items-center justify-between gap-3 p-3 rounded-xl border border-borderline text-xs">
                  <div>
                    <p className="font-semibold text-ink">
                      {s.device}{' '}
                      {s.current && (
                        <span className="ml-1.5 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px]">
                          Current
                        </span>
                      )}
                    </p>
                    <p className="text-ink-secondary">{s.location} • {s.ip} • {s.lastSeen}</p>
                  </div>
                  {!s.current && (
                    <Button size="xs" variant="outline" icon={LogOut} onClick={() => revokeSession(s.id)}>
                      Revoke
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface p-6 space-y-4">
            <h3 className="text-base font-semibold text-ink flex items-center gap-2">
              <Database className="w-4 h-4 text-brand" /> Application & Backup Config
            </h3>
            <div className="p-3.5 rounded-xl bg-slate-50 border border-borderline text-xs space-y-1.5">
              <p><strong>Backend REST API:</strong> <code className="font-mono text-brand">{API_BASE_URL}</code></p>
              <p><strong>Database Stack:</strong> MongoDB + Node.js / Express.js</p>
              <p><strong>Mock Fallback Mode:</strong> Enabled via <code className="font-mono">VITE_USE_MOCK_FALLBACK</code></p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={Database}
                onClick={() => toast.success('Manual backup snapshot queued.')}
              >
                Trigger Backup Now
              </Button>
              <Button
                variant="danger"
                size="sm"
                icon={RefreshCw}
                onClick={() => setResetConfirm(true)}
              >
                Reset Demo Data
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="card-surface overflow-hidden">
        <div className="px-5 py-4 border-b border-borderline flex items-center gap-2">
          <History className="w-4 h-4 text-navy" />
          <h3 className="text-base font-semibold text-ink">Audit & Activity Logs</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-[11px] uppercase tracking-wider text-ink-secondary border-b border-borderline">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Actor</th>
                <th className="px-4 py-3">Action</th>
                <th className="px-4 py-3">Module</th>
                <th className="px-4 py-3">IP Address</th>
                <th className="px-4 py-3">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderline text-xs">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold">{log.id}</td>
                  <td className="px-4 py-3 font-medium text-ink">{log.actor}</td>
                  <td className="px-4 py-3 text-ink">{log.action}</td>
                  <td className="px-4 py-3 text-ink-secondary">{log.module}</td>
                  <td className="px-4 py-3 font-mono text-ink-muted">{log.ip}</td>
                  <td className="px-4 py-3 text-ink-secondary">{log.timestamp}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDialog
        isOpen={resetConfirm}
        onClose={() => setResetConfirm(false)}
        onConfirm={handleResetDemo}
        title="Reset Demo Data?"
        message="This will restore all mock orders, refunds, customers, tickets, and settings back to the initial seed dataset."
        confirmLabel="Reset Data"
      />
    </div>
  );
}
