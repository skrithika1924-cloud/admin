import { useMemo, useState } from 'react';
import { Star, Smile, Meh, Frown } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import PageHeader from '../../components/common/PageHeader';
import StatCard from '../../components/common/StatCard';
import SearchBar from '../../components/common/SearchBar';
import Select from '../../components/common/Select';
import StatusBadge from '../../components/common/StatusBadge';
import { dataService } from '../../services/dataService';
import { chartData } from '../../services/mockData';
import { formatDate } from '../../utils/formatters';

export default function FeedbackManagement() {
  const [feedback] = useState(() => dataService.getCollection('feedback'));
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return feedback.filter((f) => {
      const mCat = category === 'All' || f.category === category;
      const mSearch =
        !q ||
        f.customerName.toLowerCase().includes(q) ||
        f.restaurantName.toLowerCase().includes(q) ||
        f.comment.toLowerCase().includes(q);
      return mCat && mSearch;
    });
  }, [feedback, category, search]);

  const avgRating = (
    feedback.reduce((sum, f) => sum + f.rating, 0) / Math.max(1, feedback.length)
  ).toFixed(1);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Feedback Management"
        subtitle="Track customer ratings, category feedback, and complaint satisfaction analytics."
        breadcrumbs={[{ label: 'Support', to: '/support/dashboard' }, { label: 'Feedback' }]}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Average Rating" value={`${avgRating} / 5`} change="+0.2" subtitle="last 30 days" icon={Star} accent="amber" />
        <StatCard title="Satisfied" value={feedback.filter((f) => f.satisfaction === 'Satisfied').length} icon={Smile} accent="green" />
        <StatCard title="Neutral" value={feedback.filter((f) => f.satisfaction === 'Neutral').length} icon={Meh} accent="blue" />
        <StatCard title="Unsatisfied" value={feedback.filter((f) => f.satisfaction === 'Unsatisfied').length} icon={Frown} accent="red" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 card-surface p-5">
          <h3 className="text-base font-semibold text-ink mb-1">Rating Analytics</h3>
          <p className="text-xs text-ink-secondary mb-4">Distribution across all customer reviews</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.ratingDistribution}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" vertical={false} />
                <XAxis dataKey="stars" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                <Bar dataKey="count" fill="#15965A" radius={[8, 8, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <div className="card-surface p-4 flex flex-col sm:flex-row gap-3">
            <SearchBar value={search} onChange={setSearch} placeholder="Search customer, restaurant, or feedback..." />
            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={['All', 'Food Quality', 'Packaging', 'Delivery Speed', 'Order Accuracy', 'Support Experience']}
              containerClassName="sm:w-52"
            />
          </div>

          <div className="space-y-3">
            {filtered.map((f) => (
              <div key={f.id} className="card-surface p-4 space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink">
                      {f.customerName}{' '}
                      <span className="text-xs font-normal text-ink-secondary">
                        on {f.restaurantName} ({f.orderId})
                      </span>
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < f.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-200'
                          }`}
                        />
                      ))}
                      <span className="text-[11px] text-ink-muted ml-2">
                        {f.category} • {formatDate(f.date)}
                      </span>
                    </div>
                  </div>
                  <StatusBadge status={f.satisfaction} />
                </div>
                <p className="text-xs text-ink-secondary leading-relaxed">“{f.comment}”</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
