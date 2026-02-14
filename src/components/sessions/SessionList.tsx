import type { DevSession } from '../../types';
import SessionCard from './SessionCard';

interface Props {
  sessions: DevSession[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onNew: () => void;
  searchText: string;
  onSearchChange: (v: string) => void;
}

export default function SessionList({ sessions, selectedId, onSelect, onNew, searchText, onSearchChange }: Props) {
  const filtered = searchText
    ? sessions.filter(s => {
        const q = searchText.toLowerCase();
        return (
          (s.film_stock_name || '').toLowerCase().includes(q) ||
          (s.developer_name || '').toLowerCase().includes(q) ||
          s.roll_number.toLowerCase().includes(q) ||
          s.roll_title.toLowerCase().includes(q)
        );
      })
    : sessions;

  return (
    <div className="flex flex-col h-full w-80 border-r border-border bg-surface-alt">
      <div className="p-3 border-b border-border space-y-2">
        <button onClick={onNew} className="w-full py-2 text-sm rounded bg-accent text-surface font-medium hover:bg-accent-glow">+ New Session</button>
        <input
          className="w-full bg-surface border border-border rounded px-2 py-1.5 text-sm text-text placeholder:text-text-muted outline-none focus:border-accent"
          placeholder="Search sessions..."
          value={searchText}
          onChange={e => onSearchChange(e.target.value)}
        />
      </div>
      <div className="flex-1 overflow-y-auto">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-text-muted text-sm">
            {sessions.length === 0 ? 'No sessions yet. Create your first one!' : 'No matches.'}
          </div>
        ) : (
          filtered.map(s => (
            <SessionCard key={s.id} session={s} selected={s.id === selectedId} onClick={() => onSelect(s.id!)} />
          ))
        )}
      </div>
    </div>
  );
}
