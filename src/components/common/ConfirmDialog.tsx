import Modal from './Modal';

interface Props {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}

export default function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Delete', danger = true }: Props) {
  return (
    <Modal open={open} onClose={onClose} title={title} width="max-w-sm">
      <p className="text-sm text-text-secondary mb-4">{message}</p>
      <div className="flex justify-end gap-2">
        <button onClick={onClose} className="px-3 py-1.5 text-sm rounded border border-border text-text-secondary hover:bg-surface-hover">Cancel</button>
        <button
          onClick={() => { onConfirm(); onClose(); }}
          className={`px-3 py-1.5 text-sm rounded font-medium ${danger ? 'bg-danger text-white hover:bg-danger/80' : 'bg-accent text-surface hover:bg-accent-glow'}`}
        >{confirmLabel}</button>
      </div>
    </Modal>
  );
}
