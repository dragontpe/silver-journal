interface BarItem {
  label: string;
  value: number;
  sub?: string;
}

interface Props {
  title: string;
  items: BarItem[];
  maxItems?: number;
}

export default function SimpleChart({ title, items, maxItems = 10 }: Props) {
  const display = items.slice(0, maxItems);
  const max = Math.max(...display.map(i => i.value), 1);

  return (
    <div className="bg-surface-alt border border-border rounded-lg p-4">
      <h3 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">{title}</h3>
      {display.length === 0 ? (
        <div className="text-sm text-text-muted py-4 text-center">No data yet</div>
      ) : (
        <div className="space-y-2">
          {display.map((item, i) => (
            <div key={i}>
              <div className="flex items-center justify-between text-xs mb-0.5">
                <span className="text-text truncate mr-2">{item.label}</span>
                <span className="text-text-muted mono shrink-0">{item.value}{item.sub ? ` ${item.sub}` : ''}</span>
              </div>
              <div className="h-2 bg-surface rounded-full overflow-hidden">
                <div
                  className="h-full bg-accent rounded-full transition-all"
                  style={{ width: `${(item.value / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
