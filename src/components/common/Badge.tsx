interface Props {
  children: React.ReactNode;
  variant?: 'default' | 'accent' | 'warning';
}

export default function Badge({ children, variant = 'default' }: Props) {
  const colors = {
    default: 'bg-surface-active text-text-secondary',
    accent: 'bg-accent/20 text-accent',
    warning: 'bg-accent-dim/20 text-accent-dim',
  };
  return (
    <span className={`inline-block px-1.5 py-0.5 rounded text-xs font-medium ${colors[variant]}`}>
      {children}
    </span>
  );
}
