import { useState } from 'react';

interface Props<T> {
  items: T[];
  value: number | null;
  onChange: (id: number | null) => void;
  getLabel: (item: T) => string;
  getId: (item: T) => number;
  onAdd: (name: string) => Promise<number>;
  placeholder?: string;
  label?: string;
}

export default function DropdownWithAdd<T>({ items, value, onChange, getLabel, getId, onAdd, placeholder = 'Select...', label }: Props<T>) {
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const handleAdd = async () => {
    if (!newName.trim()) return;
    const id = await onAdd(newName.trim());
    setNewName('');
    setAdding(false);
    onChange(id);
  };

  return (
    <div>
      {label && <label className="block text-xs text-text-muted mb-1">{label}</label>}
      <div className="flex gap-1">
        <select
          value={value ?? ''}
          onChange={e => onChange(e.target.value ? Number(e.target.value) : null)}
          className="flex-1 bg-surface border border-border rounded px-2 py-1.5 text-sm text-text outline-none focus:border-accent"
        >
          <option value="">{placeholder}</option>
          {items.map(item => (
            <option key={getId(item)} value={getId(item)}>{getLabel(item)}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setAdding(true)}
          className="px-2 py-1 text-sm border border-border rounded text-accent hover:bg-surface-hover"
          title="Quick add"
        >+</button>
      </div>
      {adding && (
        <div className="flex gap-1 mt-1">
          <input
            autoFocus
            className="flex-1 bg-surface border border-accent/40 rounded px-2 py-1 text-sm text-text outline-none"
            placeholder="Name..."
            value={newName}
            onChange={e => setNewName(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter') handleAdd();
              if (e.key === 'Escape') { setAdding(false); setNewName(''); }
            }}
          />
          <button onClick={handleAdd} className="px-2 py-1 text-xs bg-accent text-surface rounded hover:bg-accent-glow">Add</button>
          <button onClick={() => { setAdding(false); setNewName(''); }} className="px-2 py-1 text-xs border border-border rounded text-text-muted hover:bg-surface-hover">Cancel</button>
        </div>
      )}
    </div>
  );
}
