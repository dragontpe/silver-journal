interface Props {
  value: number | null;
  onChange?: (v: number | null) => void;
  size?: 'sm' | 'md';
}

export default function StarRating({ value, onChange, size = 'md' }: Props) {
  const stars = [1, 2, 3, 4, 5];
  const cls = size === 'sm' ? 'text-sm' : 'text-lg';
  return (
    <span className={`inline-flex gap-0.5 ${cls}`}>
      {stars.map(s => (
        <button
          key={s}
          type="button"
          onClick={() => onChange?.(value === s ? null : s)}
          className={`${onChange ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition-transform ${s <= (value || 0) ? 'text-star' : 'text-text-muted'}`}
          disabled={!onChange}
        >
          ★
        </button>
      ))}
    </span>
  );
}
