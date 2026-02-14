import { useState } from 'react';
import Modal from '../common/Modal';
import type { GearTab } from '../../types';

interface Props {
  open: boolean;
  onClose: () => void;
  onSave: (data: Record<string, string | number | null>) => void;
  tab: GearTab;
  initial?: Record<string, string | number | null>;
}

const fields: Record<GearTab, { key: string; label: string; type?: string }[]> = {
  cameras: [
    { key: 'name', label: 'Name' },
    { key: 'type', label: 'Type' },
    { key: 'notes', label: 'Notes' },
  ],
  lenses: [
    { key: 'name', label: 'Name' },
    { key: 'focal_length', label: 'Focal Length' },
    { key: 'max_aperture', label: 'Max Aperture' },
    { key: 'notes', label: 'Notes' },
  ],
  filmStocks: [
    { key: 'name', label: 'Name' },
    { key: 'manufacturer', label: 'Manufacturer' },
    { key: 'iso', label: 'Box Speed ISO', type: 'number' },
    { key: 'type', label: 'Type' },
    { key: 'format', label: 'Format' },
    { key: 'notes', label: 'Notes' },
  ],
  developers: [
    { key: 'name', label: 'Name' },
    { key: 'manufacturer', label: 'Manufacturer' },
    { key: 'type', label: 'Type' },
    { key: 'stock_dilution', label: 'Stock Dilution' },
    { key: 'notes', label: 'Notes' },
  ],
};

const titles: Record<GearTab, string> = {
  cameras: 'Camera',
  lenses: 'Lens',
  filmStocks: 'Film Stock',
  developers: 'Developer',
};

export default function GearForm({ open, onClose, onSave, tab, initial }: Props) {
  const [form, setForm] = useState<Record<string, string | number | null>>(initial || {});

  const handleSave = () => {
    if (!form.name) return;
    onSave({ ...initial, ...form });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={`${initial?.id ? 'Edit' : 'Add'} ${titles[tab]}`}>
      <div className="space-y-3">
        {fields[tab].map(f => (
          <div key={f.key}>
            <label className="block text-xs text-text-muted mb-1">{f.label}{f.key === 'name' && ' *'}</label>
            <input
              type={f.type || 'text'}
              className="w-full bg-surface border border-border rounded px-2 py-1.5 text-sm text-text outline-none focus:border-accent"
              value={form[f.key] ?? ''}
              onChange={e => setForm({ ...form, [f.key]: f.type === 'number' ? (e.target.value ? Number(e.target.value) : null) : e.target.value })}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-end gap-2 mt-4">
        <button onClick={onClose} className="px-3 py-1.5 text-sm rounded border border-border text-text-secondary hover:bg-surface-hover">Cancel</button>
        <button onClick={handleSave} className="px-3 py-1.5 text-sm rounded bg-accent text-surface font-medium hover:bg-accent-glow">Save</button>
      </div>
    </Modal>
  );
}
