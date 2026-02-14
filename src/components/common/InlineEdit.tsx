import { useState, useRef, useEffect } from 'react';

interface Props {
  value: string;
  onSave: (v: string) => void;
  placeholder?: string;
  mono?: boolean;
  multiline?: boolean;
}

export default function InlineEdit({ value, onSave, placeholder = '—', mono, multiline }: Props) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const ref = useRef<HTMLInputElement & HTMLTextAreaElement>(null);

  useEffect(() => { setDraft(value); }, [value]);
  useEffect(() => { if (editing) ref.current?.focus(); }, [editing]);

  const commit = () => {
    setEditing(false);
    if (draft !== value) onSave(draft);
  };

  const cancel = () => {
    setEditing(false);
    setDraft(value);
  };

  if (editing) {
    const cls = `w-full bg-surface border border-accent/40 rounded px-2 py-1 text-sm text-text outline-none focus:border-accent ${mono ? 'mono' : ''}`;
    if (multiline) {
      return (
        <textarea
          ref={ref as React.RefObject<HTMLTextAreaElement>}
          className={`${cls} resize-none`}
          rows={2}
          value={draft}
          onChange={e => setDraft(e.target.value)}
          onBlur={commit}
          onKeyDown={e => { if (e.key === 'Escape') cancel(); }}
        />
      );
    }
    return (
      <input
        ref={ref as React.RefObject<HTMLInputElement>}
        className={cls}
        value={draft}
        onChange={e => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={e => {
          if (e.key === 'Enter') commit();
          if (e.key === 'Escape') cancel();
        }}
      />
    );
  }

  return (
    <span
      onClick={() => setEditing(true)}
      className={`cursor-pointer hover:bg-surface-hover rounded px-1 py-0.5 -mx-1 text-sm ${mono ? 'mono' : ''} ${value ? 'text-text' : 'text-text-muted'}`}
    >
      {value || placeholder}
    </span>
  );
}
