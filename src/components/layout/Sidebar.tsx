import type { NavPage } from '../../types';

interface Props {
  current: NavPage;
  onChange: (p: NavPage) => void;
  collapsed: boolean;
  onToggle: () => void;
}

const items: { page: NavPage; icon: string; label: string }[] = [
  { page: 'sessions', icon: '◉', label: 'Sessions' },
  { page: 'lookup',   icon: '⊘', label: 'Lookup' },
  { page: 'gear',     icon: '⚙', label: 'Gear' },
  { page: 'insights', icon: '▤', label: 'Insights' },
  { page: 'settings', icon: '⊞', label: 'Settings' },
];

export default function Sidebar({ current, onChange, collapsed, onToggle }: Props) {
  return (
    <nav className={`flex flex-col border-r border-border bg-surface-alt transition-all ${collapsed ? 'w-12' : 'w-44'}`}>
      <div className="flex items-center justify-between px-3 py-3 border-b border-border-subtle">
        {!collapsed && <span className="text-xs font-bold tracking-widest text-accent uppercase">Silver Journal</span>}
        <button onClick={onToggle} className="text-text-muted hover:text-text text-sm">{collapsed ? '▶' : '◀'}</button>
      </div>
      <div className="flex-1 py-2">
        {items.map(({ page, icon, label }) => (
          <button
            key={page}
            onClick={() => onChange(page)}
            className={`w-full flex items-center gap-2 px-3 py-2 text-sm transition-colors ${
              current === page
                ? 'bg-surface-active text-accent font-medium'
                : 'text-text-secondary hover:bg-surface-hover hover:text-text'
            }`}
          >
            <span className="text-base">{icon}</span>
            {!collapsed && <span>{label}</span>}
          </button>
        ))}
      </div>
    </nav>
  );
}
