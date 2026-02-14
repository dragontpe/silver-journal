import { useState, useEffect } from 'react';
import DropdownWithAdd from '../common/DropdownWithAdd';
import StarRating from '../common/StarRating';
import { useCameras, useLenses, useFilmStocks, useDevelopers } from '../../hooks/useDatabase';
import * as cmd from '../../lib/commands';
import { todayISO } from '../../lib/utils';
import type { DevSession } from '../../types';

interface Props {
  onSave: (id: number) => void;
  onCancel: () => void;
}

const CONTRAST_OPTS = ['', 'Too flat', 'Low', 'Normal', 'High', 'Too dense'];
const GRAIN_OPTS = ['', 'Very fine', 'Fine', 'Moderate', 'Prominent', 'Excessive'];
const SHADOW_OPTS = ['', 'Blocked', 'Thin', 'Good', 'Rich'];
const HIGHLIGHT_OPTS = ['', 'Blown', 'Bright', 'Good', 'Compressed'];
const SHARPNESS_OPTS = ['', 'Soft', 'Normal', 'Sharp', 'Very sharp'];

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div>
      <label className="block text-xs text-text-muted mb-1">{label}</label>
      <select value={value} onChange={e => onChange(e.target.value)} className="w-full bg-surface border border-border rounded px-2 py-1.5 text-sm text-text outline-none focus:border-accent">
        {options.map(o => <option key={o} value={o}>{o || '—'}</option>)}
      </select>
    </div>
  );
}

function Field({ label, value, onChange, mono, placeholder, multiline }: {
  label: string; value: string; onChange: (v: string) => void; mono?: boolean; placeholder?: string; multiline?: boolean;
}) {
  const cls = `w-full bg-surface border border-border rounded px-2 py-1.5 text-sm text-text outline-none focus:border-accent ${mono ? 'mono' : ''}`;
  return (
    <div>
      <label className="block text-xs text-text-muted mb-1">{label}</label>
      {multiline ? (
        <textarea className={`${cls} resize-none`} rows={2} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
      ) : (
        <input className={cls} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} />
      )}
    </div>
  );
}

function NumberField({ label, value, onChange, placeholder }: {
  label: string; value: number | null; onChange: (v: number | null) => void; placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs text-text-muted mb-1">{label}</label>
      <input
        type="number" step="any"
        className="w-full bg-surface border border-border rounded px-2 py-1.5 text-sm text-text mono outline-none focus:border-accent"
        value={value ?? ''} onChange={e => onChange(e.target.value ? Number(e.target.value) : null)} placeholder={placeholder}
      />
    </div>
  );
}

export default function SessionForm({ onSave, onCancel }: Props) {
  const cameras = useCameras();
  const lenses = useLenses();
  const filmStocks = useFilmStocks();
  const developers = useDevelopers();

  const [form, setForm] = useState<Partial<DevSession>>({ date: todayISO() });
  const [lastCombo, setLastCombo] = useState<DevSession | null>(null);

  const set = <K extends keyof DevSession>(key: K, value: DevSession[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  // Smart prefill: check for previous session with same film+developer combo
  useEffect(() => {
    if (form.film_stock_id && form.developer_id) {
      cmd.getLastSessionForCombo(form.film_stock_id, form.developer_id).then(s => setLastCombo(s ?? null));
    } else {
      setLastCombo(null);
    }
  }, [form.film_stock_id, form.developer_id]);

  const prefillFromLast = () => {
    if (!lastCombo) return;
    setForm(prev => ({
      ...prev,
      dilution: lastCombo.dilution,
      target_time: lastCombo.target_time,
      target_temp: lastCombo.target_temp,
      target_iso: lastCombo.target_iso,
      push_pull: lastCombo.push_pull,
      agitation: lastCombo.agitation,
      prewash: lastCombo.prewash,
    }));
  };

  const handleSubmit = async () => {
    if (!form.date) return;
    const id = await cmd.createSession(form as DevSession);
    onSave(id);
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-text">New Session</h1>
          <div className="flex gap-2">
            <button onClick={onCancel} className="px-3 py-1.5 text-sm rounded border border-border text-text-secondary hover:bg-surface-hover">Cancel</button>
            <button onClick={handleSubmit} className="px-4 py-1.5 text-sm rounded bg-accent text-surface font-medium hover:bg-accent-glow">Save</button>
          </div>
        </div>

        {/* Next Time callout from previous session */}
        {lastCombo?.next_time && (
          <div className="bg-accent/10 border border-accent/30 rounded-lg p-3">
            <div className="text-xs font-semibold text-accent mb-1">Previous "Next Time" Notes ({lastCombo.date})</div>
            <p className="text-sm text-text">{lastCombo.next_time}</p>
          </div>
        )}

        {lastCombo && (
          <button onClick={prefillFromLast} className="text-sm text-accent hover:text-accent-glow underline">
            Copy recipe from {lastCombo.date} session
          </button>
        )}

        {/* Roll Info */}
        <section>
          <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Roll Info</h2>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Date *" value={form.date || ''} onChange={v => set('date', v)} mono placeholder="YYYY-MM-DD" />
            <Field label="Roll Number" value={form.roll_number || ''} onChange={v => set('roll_number', v)} mono placeholder="R-147" />
            <div className="col-span-2">
              <Field label="Roll Title" value={form.roll_title || ''} onChange={v => set('roll_title', v)} placeholder="Taipei night market series" />
            </div>
            <DropdownWithAdd label="Camera" items={cameras.cameras} value={form.camera_id ?? null} onChange={v => set('camera_id', v)}
              getLabel={c => c.name} getId={c => c.id!} onAdd={async n => { const id = await cmd.createCamera({ name: n } as any); cameras.reload(); return id; }} />
            <DropdownWithAdd label="Lens" items={lenses.lenses} value={form.lens_id ?? null} onChange={v => set('lens_id', v)}
              getLabel={l => l.name} getId={l => l.id!} onAdd={async n => { const id = await cmd.createLens({ name: n } as any); lenses.reload(); return id; }} />
            <DropdownWithAdd label="Film Stock" items={filmStocks.filmStocks} value={form.film_stock_id ?? null} onChange={v => set('film_stock_id', v)}
              getLabel={f => f.name} getId={f => f.id!} onAdd={async n => { const id = await cmd.createFilmStock({ name: n } as any); filmStocks.reload(); return id; }} />
          </div>
        </section>

        {/* Recipe */}
        <section>
          <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Recipe</h2>
          <div className="grid grid-cols-2 gap-3">
            <DropdownWithAdd label="Developer" items={developers.developers} value={form.developer_id ?? null} onChange={v => set('developer_id', v)}
              getLabel={d => d.name} getId={d => d.id!} onAdd={async n => { const id = await cmd.createDeveloper({ name: n } as any); developers.reload(); return id; }} />
            <Field label="Dilution" value={form.dilution || ''} onChange={v => set('dilution', v)} mono placeholder="1+31" />
            <Field label="Target Time" value={form.target_time || ''} onChange={v => set('target_time', v)} mono placeholder="7:00" />
            <NumberField label="Target Temp (°C)" value={form.target_temp ?? null} onChange={v => set('target_temp', v)} placeholder="20.0" />
            <NumberField label="Target ISO" value={form.target_iso ?? null} onChange={v => set('target_iso', v)} placeholder="400" />
            <Field label="Push/Pull" value={form.push_pull || ''} onChange={v => set('push_pull', v)} mono placeholder="N, +1, -1" />
            <div className="col-span-2">
              <Field label="Agitation" value={form.agitation || ''} onChange={v => set('agitation', v)} placeholder="Continuous first 30s, 3 inversions every 30s" />
            </div>
            <div className="col-span-2">
              <Field label="Prewash" value={form.prewash || ''} onChange={v => set('prewash', v)} placeholder="1 min water prewash at 20°C" />
            </div>
          </div>
        </section>

        {/* Actual */}
        <section>
          <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Actual</h2>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Actual Time" value={form.actual_time || ''} onChange={v => set('actual_time', v)} mono placeholder="7:15" />
            <NumberField label="Actual Temp (°C)" value={form.actual_temp ?? null} onChange={v => set('actual_temp', v)} placeholder="20.0" />
            <div className="col-span-2">
              <Field label="Temp Notes" value={form.temp_notes || ''} onChange={v => set('temp_notes', v)} placeholder="Drifted up to 20.5°C by end" />
            </div>
            <Field label="Stop Bath" value={form.stop_bath || ''} onChange={v => set('stop_bath', v)} placeholder="Ilfostop 1+19, 1 min" />
            <Field label="Fixer" value={form.fixer || ''} onChange={v => set('fixer', v)} placeholder="Rapid Fixer 1+4, 5 min" />
            <Field label="Wash Method" value={form.wash_method || ''} onChange={v => set('wash_method', v)} placeholder="Ilford method" />
            <Field label="Wetting Agent" value={form.wetting_agent || ''} onChange={v => set('wetting_agent', v)} placeholder="Photo-Flo 1:200" />
          </div>
        </section>

        {/* Results */}
        <section>
          <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">Results</h2>
          <div className="mb-3">
            <label className="block text-xs text-text-muted mb-1">Rating</label>
            <StarRating value={form.rating ?? null} onChange={v => set('rating', v)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Select label="Contrast" value={form.contrast || ''} onChange={v => set('contrast', v)} options={CONTRAST_OPTS} />
            <Select label="Grain" value={form.grain || ''} onChange={v => set('grain', v)} options={GRAIN_OPTS} />
            <Select label="Shadow Detail" value={form.shadow_detail || ''} onChange={v => set('shadow_detail', v)} options={SHADOW_OPTS} />
            <Select label="Highlight Detail" value={form.highlight_detail || ''} onChange={v => set('highlight_detail', v)} options={HIGHLIGHT_OPTS} />
            <Select label="Sharpness" value={form.sharpness || ''} onChange={v => set('sharpness', v)} options={SHARPNESS_OPTS} />
            <div className="col-span-2">
              <Field label="Tonality Notes" value={form.tonality || ''} onChange={v => set('tonality', v)} multiline placeholder="Tonal quality notes..." />
            </div>
            <div className="col-span-2">
              <Field label="Overall Notes" value={form.overall_notes || ''} onChange={v => set('overall_notes', v)} multiline placeholder="What worked, what didn't..." />
            </div>
            <div className="col-span-2">
              <div className="bg-accent/5 border border-accent/20 rounded-lg p-3">
                <Field label="Next Time" value={form.next_time || ''} onChange={v => set('next_time', v)} multiline placeholder="Try +30s, drop temp to 19°C..." />
              </div>
            </div>
          </div>
        </section>

        <div className="flex justify-end gap-2 pb-6">
          <button onClick={onCancel} className="px-3 py-1.5 text-sm rounded border border-border text-text-secondary hover:bg-surface-hover">Cancel</button>
          <button onClick={handleSubmit} className="px-4 py-1.5 text-sm rounded bg-accent text-surface font-medium hover:bg-accent-glow">Save Session</button>
        </div>
      </div>
    </div>
  );
}
