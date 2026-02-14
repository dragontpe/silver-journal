import { useState } from 'react';
import ConfirmDialog from '../common/ConfirmDialog';

interface Props<T> {
  items: T[];
  getName: (item: T) => string;
  getSubtext: (item: T) => string;
  getCount: (item: T) => number;
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
}

export default function GearList<T extends { id?: number | null }>({ items, getName, getSubtext, getCount, onEdit, onDelete }: Props<T>) {
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);

  return (
    <>
      {items.length === 0 ? (
        <div className="text-center py-12 text-text-muted text-sm">No items yet. Click + to add one.</div>
      ) : (
        <div className="divide-y divide-border-subtle">
          {items.map(item => (
            <div key={item.id ?? getName(item)} className="flex items-center justify-between px-4 py-2.5 hover:bg-surface-hover group">
              <div className="flex-1 min-w-0">
                <div className="text-sm text-text font-medium truncate">{getName(item)}</div>
                {getSubtext(item) && <div className="text-xs text-text-muted truncate">{getSubtext(item)}</div>}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs text-text-muted mono">{getCount(item)} sessions</span>
                <button onClick={() => onEdit(item)} className="text-xs text-text-muted hover:text-accent opacity-0 group-hover:opacity-100 transition-opacity">Edit</button>
                <button onClick={() => setDeleteTarget(item)} className="text-xs text-text-muted hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity">Del</button>
              </div>
            </div>
          ))}
        </div>
      )}
      <ConfirmDialog
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && onDelete(deleteTarget)}
        title="Delete Item"
        message={`Delete "${deleteTarget ? getName(deleteTarget) : ''}"? Sessions using this item will have the reference cleared.`}
      />
    </>
  );
}
