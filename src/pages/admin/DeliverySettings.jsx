import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { Save, Truck, MapPin, Layers } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { dataService } from '../../services/dataService';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/formatters';

export default function DeliverySettings() {
  const { user } = useAuth();
  const initial = dataService.getAll().deliverySettings || {};

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ defaultValues: initial });

  const values = watch();

  const onSave = (data) => {
    const numeric = {
      ...data,
      deliveryRadiusKm: Number(data.deliveryRadiusKm),
      baseDeliveryCharge: Number(data.baseDeliveryCharge),
      perKmRate: Number(data.perKmRate),
      minDeliveryCharge: Number(data.minDeliveryCharge),
      freeDeliveryThreshold: Number(data.freeDeliveryThreshold),
      tier1Charge: Number(data.tier1Charge),
      tier2Charge: Number(data.tier2Charge),
      peakSurgeMultiplier: Number(data.peakSurgeMultiplier),
      maxEstimatedMins: Number(data.maxEstimatedMins),
    };
    dataService.setCollection('deliverySettings', numeric);
    dataService.appendAuditLog(
      user?.name,
      `Updated delivery fee settings (Free threshold ${formatCurrency(numeric.freeDeliveryThreshold)})`,
      'Delivery Settings'
    );
    toast.success('Delivery settings saved successfully!');
  };

  const sample6Km = Math.max(
    Number(values.minDeliveryCharge) || 0,
    (Number(values.baseDeliveryCharge) || 0) + 6 * (Number(values.perKmRate) || 0)
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Settings"
        subtitle="Configure delivery radius, base & per-km pricing, distance tiers, and free delivery thresholds."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Delivery Settings' }]}
      />

      <form onSubmit={handleSubmit(onSave)} className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 space-y-5">
          {/* Core Pricing */}
          <div className="card-surface p-6 space-y-4">
            <h3 className="text-base font-semibold text-ink flex items-center gap-2">
              <Truck className="w-4 h-4 text-brand" /> Core Delivery Pricing
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Delivery Radius (km)"
                type="number"
                error={errors.deliveryRadiusKm?.message}
                {...register('deliveryRadiusKm', { required: 'Required', min: 1 })}
              />
              <Input
                label="Base Delivery Charge (₹)"
                type="number"
                {...register('baseDeliveryCharge', { required: 'Required', min: 0 })}
              />
              <Input
                label="Per-Kilometer Rate (₹/km)"
                type="number"
                {...register('perKmRate', { required: 'Required', min: 0 })}
              />
              <Input
                label="Minimum Delivery Charge (₹)"
                type="number"
                {...register('minDeliveryCharge', { required: 'Required', min: 0 })}
              />
              <Input
                label="Free Delivery Threshold (₹)"
                type="number"
                {...register('freeDeliveryThreshold', { required: 'Required', min: 0 })}
              />
              <Input
                label="Peak Surge Multiplier"
                type="number"
                step="0.05"
                {...register('peakSurgeMultiplier')}
              />
            </div>
          </div>

          {/* Tier Configuration */}
          <div className="card-surface p-6 space-y-4">
            <h3 className="text-base font-semibold text-ink flex items-center gap-2">
              <Layers className="w-4 h-4 text-navy" /> Zone Tier Settings
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Tier 1 Label" {...register('tier1Label')} />
              <Input label="Tier 1 Charge (₹)" type="number" {...register('tier1Charge')} />
              <Input label="Tier 2 Label" {...register('tier2Label')} />
              <Input label="Tier 2 Charge (₹)" type="number" {...register('tier2Charge')} />
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" variant="navy" size="lg" icon={Save}>
              Save Delivery Configuration
            </Button>
          </div>
        </div>

        {/* Live Estimator Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-2xl bg-navy text-white p-6 space-y-4 shadow-lg">
            <div className="flex items-center gap-2 text-sky-300 text-xs font-semibold uppercase tracking-wider">
              <MapPin className="w-4 h-4" /> Live Fare Preview
            </div>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between pb-2 border-b border-white/10">
                <span className="text-slate-300">Max Service Radius</span>
                <span className="font-bold">{values.deliveryRadiusKm} km</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-white/10">
                <span className="text-slate-300">Sample 6 km Order Fee</span>
                <span className="font-bold text-sky-300">{formatCurrency(sample6Km)}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-white/10">
                <span className="text-slate-300">{values.tier1Label}</span>
                <span className="font-bold">{formatCurrency(values.tier1Charge)}</span>
              </div>
              <div className="flex justify-between pb-2 border-b border-white/10">
                <span className="text-slate-300">{values.tier2Label}</span>
                <span className="font-bold">{formatCurrency(values.tier2Charge)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-300">Free Delivery Above</span>
                <span className="font-bold text-emerald-300">
                  {formatCurrency(values.freeDeliveryThreshold)}
                </span>
              </div>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
