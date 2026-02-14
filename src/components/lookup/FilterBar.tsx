import type { SessionFilters, Camera, FilmStock, Developer, Tag } from '../../types';

interface Props {
  filters: SessionFilters;
  onChange: (f: SessionFilters) => void;
  cameras: Camera[];
  filmStocks: FilmStock[];
  developers: Developer[];
  tags: Tag[];
}

export default function FilterBar({ filters, onChange, cameras, filmStocks, developers, tags }: Props) {
  const set = (key: keyof SessionFilters, value: unknown) =>
    onChange({ ...filters, [key]: value || undefined });

  return (
    <div className="flex flex-wrap gap-2 p-3 border-b border-border bg-surface-alt">
      <select value={filters.film_stock_id ?? ''} onChange={e => set('film_stock_id', e.target.value ? Number(e.target.value) : null)}
        className="bg-surface border border-border rounded px-2 py-1 text-xs text-text outline-none">
        <option value="">All Films</option>
        {filmStocks.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
      </select>
      <select value={filters.developer_id ?? ''} onChange={e => set('developer_id', e.target.value ? Number(e.target.value) : null)}
        className="bg-surface border border-border rounded px-2 py-1 text-xs text-text outline-none">
        <option value="">All Developers</option>
        {developers.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
      </select>
      <select value={filters.camera_id ?? ''} onChange={e => set('camera_id', e.target.value ? Number(e.target.value) : null)}
        className="bg-surface border border-border rounded px-2 py-1 text-xs text-text outline-none">
        <option value="">All Cameras</option>
        {cameras.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <input placeholder="Dilution..." value={filters.dilution ?? ''} onChange={e => set('dilution', e.target.value)}
        className="bg-surface border border-border rounded px-2 py-1 text-xs text-text outline-none w-24" />
      <input placeholder="Push/Pull..." value={filters.push_pull ?? ''} onChange={e => set('push_pull', e.target.value)}
        className="bg-surface border border-border rounded px-2 py-1 text-xs text-text outline-none w-20" />
      <select value={filters.min_rating ?? ''} onChange={e => set('min_rating', e.target.value ? Number(e.target.value) : null)}
        className="bg-surface border border-border rounded px-2 py-1 text-xs text-text outline-none">
        <option value="">Min Rating</option>
        {[1,2,3,4,5].map(r => <option key={r} value={r}>{r}+ ★</option>)}
      </select>
      <select value={filters.tag_id ?? ''} onChange={e => set('tag_id', e.target.value ? Number(e.target.value) : null)}
        className="bg-surface border border-border rounded px-2 py-1 text-xs text-text outline-none">
        <option value="">All Tags</option>
        {tags.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
      </select>
      <input type="date" value={filters.date_from ?? ''} onChange={e => set('date_from', e.target.value)}
        className="bg-surface border border-border rounded px-2 py-1 text-xs text-text outline-none" />
      <span className="text-text-muted text-xs self-center">to</span>
      <input type="date" value={filters.date_to ?? ''} onChange={e => set('date_to', e.target.value)}
        className="bg-surface border border-border rounded px-2 py-1 text-xs text-text outline-none" />
      <input placeholder="Search..." value={filters.search ?? ''} onChange={e => set('search', e.target.value)}
        className="bg-surface border border-border rounded px-2 py-1 text-xs text-text outline-none flex-1 min-w-[120px]" />
      <button onClick={() => onChange({})} className="px-2 py-1 text-xs text-text-muted hover:text-text border border-border rounded hover:bg-surface-hover">Clear</button>
    </div>
  );
}
