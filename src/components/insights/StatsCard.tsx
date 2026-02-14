interface Props {
  label: string;
  value: string | number;
  sub?: string;
}

export default function StatsCard({ label, value, sub }: Props) {
  return (
    <div className="bg-surface-alt border border-border rounded-lg p-4">
      <div className="text-xs text-text-muted uppercase tracking-wider mb-1">{label}</div>
      <div className="text-2xl font-bold text-text mono">{value}</div>
      {sub && <div className="text-xs text-text-secondary mt-0.5">{sub}</div>}
    </div>
  );
}
