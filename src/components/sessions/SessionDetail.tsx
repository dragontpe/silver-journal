import { useState, useEffect, useCallback } from 'react';
import InlineEdit from '../common/InlineEdit';
import StarRating from '../common/StarRating';
import Badge from '../common/Badge';
import ConfirmDialog from '../common/ConfirmDialog';
import * as cmd from '../../lib/commands';
import { formatDate, formatTemp } from '../../lib/utils';
import type { DevSession, Camera, Lens, FilmStock, Developer, TempUnit } from '../../types';

interface Props {
  sessionId: number;
  cameras: Camera[];
  lenses: Lens[];
  filmStocks: FilmStock[];
  developers: Developer[];
  tempUnit: TempUnit;
  onDeleted: () => void;
  onUpdated: () => void;
}

function Section({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className="border-b border-border-subtle pb-4">
      <button onClick={() => setOpen(!open)} className="flex items-center gap-1 text-xs font-semibold text-text-muted uppercase tracking-wider mb-2 hover:text-text">
        <span className={`transition-transform ${open ? 'rotate-90' : ''}`}>▸</span> {title}
      </button>
      {open && children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-baseline gap-3 py-1">
      <span className="text-xs text-text-muted w-28 shrink-0">{label}</span>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

function InlineSelect({ value, onSave, options }: { value: string; onSave: (v: string) => void; options: string[] }) {
  return (
    <select
      value={value}
      onChange={e => onSave(e.target.value)}
      className="bg-transparent text-sm text-text border-none outline-none cursor-pointer hover:bg-surface-hover rounded px-1 py-0.5 -mx-1"
    >
      {options.map(o => <option key={o} value={o}>{o || '—'}</option>)}
    </select>
  );
}

function GearSelect({ value, items, onSave }: { value: number | null; items: { id: number; name: string }[]; onSave: (id: number | null) => void }) {
  return (
    <select
      value={value ?? ''}
      onChange={e => onSave(e.target.value ? Number(e.target.value) : null)}
      className="bg-transparent text-sm text-text border-none outline-none cursor-pointer hover:bg-surface-hover rounded px-1 py-0.5 -mx-1"
    >
      <option value="">—</option>
      {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
    </select>
  );
}

export default function SessionDetail({ sessionId, cameras, lenses, filmStocks, developers, tempUnit, onDeleted, onUpdated }: Props) {
  const [session, setSession] = useState<DevSession | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const load = useCallback(async () => {
    setSession(await cmd.getSessionById(sessionId));
  }, [sessionId]);

  useEffect(() => { load(); }, [load]);

  if (!session) return <div className="flex-1 flex items-center justify-center text-text-muted text-sm">Loading...</div>;

  const save = async (updates: Partial<DevSession>) => {
    const updated = { ...session, ...updates };
    await cmd.updateSession(updated);
    setSession(updated);
    onUpdated();
  };

  const handleDelete = async () => {
    await cmd.deleteSession(sessionId);
    onDeleted();
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Next Time callout */}
        {session.next_time && (
          <div className="bg-accent/10 border border-accent/30 rounded-lg p-3">
            <div className="text-xs font-semibold text-accent mb-1">Next Time</div>
            <InlineEdit value={session.next_time} onSave={v => save({ next_time: v })} multiline />
          </div>
        )}

        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs text-text-muted">{formatDate(session.date)}</div>
            <h1 className="text-lg font-semibold text-text">
              {session.film_stock_name || 'Untitled Session'}
              {session.developer_name && <span className="text-text-secondary font-normal"> + {session.developer_name}</span>}
            </h1>
            <div className="flex gap-2 mt-1">
              {session.push_pull && session.push_pull !== 'N' && <Badge variant="accent">{session.push_pull}</Badge>}
              {!session.rating && <Badge variant="warning">unrated</Badge>}
              {!session.actual_time && <Badge>pending results</Badge>}
            </div>
          </div>
          <button onClick={() => setConfirmDelete(true)} className="text-xs text-text-muted hover:text-danger">Delete</button>
        </div>

        <Section title="Roll Info">
          <Row label="Date"><InlineEdit value={session.date} onSave={v => save({ date: v })} mono /></Row>
          <Row label="Roll Number"><InlineEdit value={session.roll_number} onSave={v => save({ roll_number: v })} mono /></Row>
          <Row label="Roll Title"><InlineEdit value={session.roll_title} onSave={v => save({ roll_title: v })} /></Row>
          <Row label="Camera"><GearSelect value={session.camera_id} items={cameras.map(c => ({ id: c.id!, name: c.name }))} onSave={id => save({ camera_id: id })} /></Row>
          <Row label="Lens"><GearSelect value={session.lens_id} items={lenses.map(l => ({ id: l.id!, name: l.name }))} onSave={id => save({ lens_id: id })} /></Row>
          <Row label="Film Stock"><GearSelect value={session.film_stock_id} items={filmStocks.map(f => ({ id: f.id!, name: f.name }))} onSave={id => save({ film_stock_id: id })} /></Row>
        </Section>

        <Section title="Recipe">
          <Row label="Developer"><GearSelect value={session.developer_id} items={developers.map(d => ({ id: d.id!, name: d.name }))} onSave={id => save({ developer_id: id })} /></Row>
          <Row label="Dilution"><InlineEdit value={session.dilution} onSave={v => save({ dilution: v })} mono /></Row>
          <Row label="Target Time"><InlineEdit value={session.target_time} onSave={v => save({ target_time: v })} mono /></Row>
          <Row label="Target Temp"><InlineEdit value={session.target_temp != null ? formatTemp(session.target_temp, tempUnit) : ''} onSave={v => save({ target_temp: parseFloat(v) || null })} mono /></Row>
          <Row label="Target ISO"><InlineEdit value={session.target_iso?.toString() || ''} onSave={v => save({ target_iso: v ? parseInt(v) : null })} mono /></Row>
          <Row label="Push/Pull"><InlineEdit value={session.push_pull} onSave={v => save({ push_pull: v })} mono /></Row>
          <Row label="Agitation"><InlineEdit value={session.agitation} onSave={v => save({ agitation: v })} /></Row>
          <Row label="Prewash"><InlineEdit value={session.prewash} onSave={v => save({ prewash: v })} /></Row>
        </Section>

        <Section title="Actual">
          <Row label="Actual Time"><InlineEdit value={session.actual_time} onSave={v => save({ actual_time: v })} mono /></Row>
          <Row label="Actual Temp"><InlineEdit value={session.actual_temp != null ? formatTemp(session.actual_temp, tempUnit) : ''} onSave={v => save({ actual_temp: parseFloat(v) || null })} mono /></Row>
          <Row label="Temp Notes"><InlineEdit value={session.temp_notes} onSave={v => save({ temp_notes: v })} /></Row>
          <Row label="Stop Bath"><InlineEdit value={session.stop_bath} onSave={v => save({ stop_bath: v })} /></Row>
          <Row label="Fixer"><InlineEdit value={session.fixer} onSave={v => save({ fixer: v })} /></Row>
          <Row label="Wash Method"><InlineEdit value={session.wash_method} onSave={v => save({ wash_method: v })} /></Row>
          <Row label="Wetting Agent"><InlineEdit value={session.wetting_agent} onSave={v => save({ wetting_agent: v })} /></Row>
        </Section>

        <Section title="Results">
          <Row label="Rating"><StarRating value={session.rating} onChange={v => save({ rating: v })} /></Row>
          <Row label="Contrast"><InlineSelect value={session.contrast} onSave={v => save({ contrast: v })} options={['', 'Too flat', 'Low', 'Normal', 'High', 'Too dense']} /></Row>
          <Row label="Grain"><InlineSelect value={session.grain} onSave={v => save({ grain: v })} options={['', 'Very fine', 'Fine', 'Moderate', 'Prominent', 'Excessive']} /></Row>
          <Row label="Shadow Detail"><InlineSelect value={session.shadow_detail} onSave={v => save({ shadow_detail: v })} options={['', 'Blocked', 'Thin', 'Good', 'Rich']} /></Row>
          <Row label="Highlights"><InlineSelect value={session.highlight_detail} onSave={v => save({ highlight_detail: v })} options={['', 'Blown', 'Bright', 'Good', 'Compressed']} /></Row>
          <Row label="Sharpness"><InlineSelect value={session.sharpness} onSave={v => save({ sharpness: v })} options={['', 'Soft', 'Normal', 'Sharp', 'Very sharp']} /></Row>
          <Row label="Tonality"><InlineEdit value={session.tonality} onSave={v => save({ tonality: v })} multiline /></Row>
          <Row label="Overall Notes"><InlineEdit value={session.overall_notes} onSave={v => save({ overall_notes: v })} multiline /></Row>
          <div className="mt-2 bg-accent/5 border border-accent/20 rounded-lg p-3">
            <label className="block text-xs font-semibold text-accent mb-1">Next Time</label>
            <InlineEdit value={session.next_time} onSave={v => save({ next_time: v })} multiline placeholder="What will you try differently next time?" />
          </div>
        </Section>

        {session.tags && session.tags.length > 0 && (
          <Section title="Tags">
            <div className="flex flex-wrap gap-1">
              {session.tags.map(t => <Badge key={t.id}>{t.name}</Badge>)}
            </div>
          </Section>
        )}
      </div>
      <ConfirmDialog
        open={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Delete Session"
        message="Permanently delete this development session? This cannot be undone."
      />
    </div>
  );
}
