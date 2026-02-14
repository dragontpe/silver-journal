import { useState } from 'react';
import type { DevSession } from '../../types';
import StarRating from '../common/StarRating';
import { formatDate } from '../../lib/utils';

interface Props {
  sessions: DevSession[];
  onCompare: (sessions: DevSession[]) => void;
}

type SortKey = 'date' | 'film_stock_name' | 'developer_name' | 'dilution' | 'target_time' | 'target_temp' | 'push_pull' | 'rating' | 'contrast' | 'grain';

export default function ResultsTable({ sessions, onCompare }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('date');
  const [sortAsc, setSortAsc] = useState(false);
  const [selected, setSelected] = useState<Set<number>>(new Set());

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortAsc(!sortAsc);
    else { setSortKey(key); setSortAsc(true); }
  };

  const sorted = [...sessions].sort((a, b) => {
    const av = a[sortKey] ?? '';
    const bv = b[sortKey] ?? '';
    const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
    return sortAsc ? cmp : -cmp;
  });

  const toggleSelect = (id: number) => {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id); else next.add(id);
    setSelected(next);
  };

  const canCompare = selected.size >= 2 && selected.size <= 3;

  const header = (key: SortKey, label: string) => (
    <th
      className="text-left py-2 px-2 text-xs text-text-muted font-medium cursor-pointer hover:text-text select-none"
      onClick={() => toggleSort(key)}
    >
      {label} {sortKey === key && (sortAsc ? '▲' : '▼')}
    </th>
  );

  return (
    <div className="flex-1 overflow-auto">
      {canCompare && (
        <div className="px-4 py-2 bg-accent/10 border-b border-accent/20 flex items-center justify-between">
          <span className="text-xs text-accent">{selected.size} sessions selected</span>
          <button
            onClick={() => onCompare(sessions.filter(s => selected.has(s.id!)))}
            className="px-3 py-1 text-xs rounded bg-accent text-surface font-medium hover:bg-accent-glow"
          >Compare</button>
        </div>
      )}
      {sorted.length === 0 ? (
        <div className="text-center py-12 text-text-muted text-sm">No sessions match your filters.</div>
      ) : (
        <table className="w-full text-sm">
          <thead className="border-b border-border sticky top-0 bg-surface-alt">
            <tr>
              <th className="py-2 px-2 w-8" />
              {header('date', 'Date')}
              {header('film_stock_name', 'Film')}
              {header('developer_name', 'Developer')}
              {header('dilution', 'Dilution')}
              {header('target_time', 'Time')}
              {header('target_temp', 'Temp')}
              {header('push_pull', 'Push/Pull')}
              {header('rating', 'Rating')}
              {header('contrast', 'Contrast')}
              {header('grain', 'Grain')}
            </tr>
          </thead>
          <tbody>
            {sorted.map(s => (
              <tr key={s.id} className="border-b border-border-subtle hover:bg-surface-hover">
                <td className="py-1.5 px-2">
                  <input type="checkbox" checked={selected.has(s.id!)} onChange={() => toggleSelect(s.id!)}
                    className="accent-accent" />
                </td>
                <td className="py-1.5 px-2 mono text-xs">{formatDate(s.date)}</td>
                <td className="py-1.5 px-2">{s.film_stock_name || '—'}</td>
                <td className="py-1.5 px-2">{s.developer_name || '—'}</td>
                <td className="py-1.5 px-2 mono">{s.dilution || '—'}</td>
                <td className="py-1.5 px-2 mono">{s.target_time || '—'}</td>
                <td className="py-1.5 px-2 mono">{s.target_temp != null ? `${s.target_temp}°` : '—'}</td>
                <td className="py-1.5 px-2 mono">{s.push_pull || '—'}</td>
                <td className="py-1.5 px-2"><StarRating value={s.rating} size="sm" /></td>
                <td className="py-1.5 px-2 text-xs">{s.contrast || '—'}</td>
                <td className="py-1.5 px-2 text-xs">{s.grain || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
