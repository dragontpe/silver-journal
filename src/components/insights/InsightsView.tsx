import { useState, useEffect } from 'react';
import StatsCard from './StatsCard';
import SimpleChart from './SimpleChart';
import StarRating from '../common/StarRating';
import * as cmd from '../../lib/commands';
import { formatDate } from '../../lib/utils';
import type { SessionStats, ComboStats, RatingAggregate, MonthCount, DevSession } from '../../types';

export default function InsightsView() {
  const [stats, setStats] = useState<SessionStats | null>(null);
  const [combos, setCombos] = useState<ComboStats[]>([]);
  const [byFilm, setByFilm] = useState<RatingAggregate[]>([]);
  const [byDev, setByDev] = useState<RatingAggregate[]>([]);
  const [monthly, setMonthly] = useState<MonthCount[]>([]);
  const [top, setTop] = useState<DevSession[]>([]);

  useEffect(() => {
    cmd.getSessionStats().then(setStats);
    cmd.getFilmDeveloperCombos().then(setCombos);
    cmd.getRatingsByFilm().then(setByFilm);
    cmd.getRatingsByDeveloper().then(setByDev);
    cmd.getMonthlyCounts().then(setMonthly);
    cmd.getTopSessions(10).then(setTop);
  }, []);

  if (!stats) return <div className="flex-1 flex items-center justify-center text-text-muted">Loading...</div>;

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <h1 className="text-lg font-semibold text-text mb-4">Insights</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatsCard label="Total Sessions" value={stats.total_sessions} />
        <StatsCard label="Avg Rating" value={stats.avg_rating != null ? stats.avg_rating.toFixed(1) : '—'} sub="out of 5" />
        <StatsCard label="Most Used Film" value={stats.most_used_film || '—'} />
        <StatsCard label="Most Used Developer" value={stats.most_used_developer || '—'} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-6">
        <SimpleChart
          title="Film + Developer Combos"
          items={combos.map(c => ({
            label: `${c.film_stock_name} + ${c.developer_name}`,
            value: c.count,
            sub: c.avg_rating != null ? `avg ${c.avg_rating.toFixed(1)}★` : undefined,
          }))}
        />
        <SimpleChart
          title="Development Frequency"
          items={monthly.map(m => ({ label: m.month, value: m.count }))}
          maxItems={12}
        />
        <SimpleChart
          title="Avg Rating by Film"
          items={byFilm.map(f => ({
            label: f.name,
            value: Math.round((f.avg_rating || 0) * 10) / 10,
            sub: `(${f.count} sessions)`,
          }))}
        />
        <SimpleChart
          title="Avg Rating by Developer"
          items={byDev.map(d => ({
            label: d.name,
            value: Math.round((d.avg_rating || 0) * 10) / 10,
            sub: `(${d.count} sessions)`,
          }))}
        />
      </div>

      {top.length > 0 && (
        <div className="bg-surface-alt border border-border rounded-lg p-4">
          <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Your Best Sessions</h3>
          <div className="space-y-2">
            {top.map(s => (
              <div key={s.id} className="flex items-center gap-3 py-1.5 border-b border-border-subtle last:border-0">
                <StarRating value={s.rating} size="sm" />
                <span className="text-sm text-text">{s.film_stock_name} + {s.developer_name}</span>
                <span className="mono text-xs text-text-muted">{s.dilution}</span>
                <span className="mono text-xs text-text-muted">{s.target_time}</span>
                <span className="text-xs text-text-muted ml-auto">{formatDate(s.date)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
