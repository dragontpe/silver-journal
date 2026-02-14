import { useState } from 'react';
import GearList from './GearList';
import GearForm from './GearForm';
import { useCameras, useLenses, useFilmStocks, useDevelopers } from '../../hooks/useDatabase';
import * as cmd from '../../lib/commands';
import type { GearTab, Camera, Lens, FilmStock, Developer } from '../../types';

const tabs: { key: GearTab; label: string }[] = [
  { key: 'cameras', label: 'Cameras' },
  { key: 'lenses', label: 'Lenses' },
  { key: 'filmStocks', label: 'Film Stocks' },
  { key: 'developers', label: 'Developers' },
];

export default function GearManager() {
  const [tab, setTab] = useState<GearTab>('cameras');
  const [formOpen, setFormOpen] = useState(false);
  const [editItem, setEditItem] = useState<Record<string, unknown> | null>(null);

  const cameras = useCameras();
  const lenses = useLenses();
  const filmStocks = useFilmStocks();
  const developers = useDevelopers();

  const handleSave = async (data: Record<string, string | number | null>) => {
    if (tab === 'cameras') {
      if (data.id) await cmd.updateCamera(data as unknown as Camera);
      else await cmd.createCamera(data as unknown as Camera);
      cameras.reload();
    } else if (tab === 'lenses') {
      if (data.id) await cmd.updateLens(data as unknown as Lens);
      else await cmd.createLens(data as unknown as Lens);
      lenses.reload();
    } else if (tab === 'filmStocks') {
      if (data.id) await cmd.updateFilmStock(data as unknown as FilmStock);
      else await cmd.createFilmStock(data as unknown as FilmStock);
      filmStocks.reload();
    } else if (tab === 'developers') {
      if (data.id) await cmd.updateDeveloper(data as unknown as Developer);
      else await cmd.createDeveloper(data as unknown as Developer);
      developers.reload();
    }
    setEditItem(null);
  };

  const handleDelete = async (item: { id?: number | null }) => {
    if (!item.id) return;
    if (tab === 'cameras') { await cmd.deleteCamera(item.id); cameras.reload(); }
    else if (tab === 'lenses') { await cmd.deleteLens(item.id); lenses.reload(); }
    else if (tab === 'filmStocks') { await cmd.deleteFilmStock(item.id); filmStocks.reload(); }
    else if (tab === 'developers') { await cmd.deleteDeveloper(item.id); developers.reload(); }
  };

  const openEdit = (item: unknown) => {
    setEditItem(item as Record<string, unknown>);
    setFormOpen(true);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div className="flex gap-1">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`px-3 py-1.5 text-xs rounded font-medium transition-colors ${
                tab === t.key ? 'bg-surface-active text-accent' : 'text-text-secondary hover:text-text hover:bg-surface-hover'
              }`}
            >{t.label}</button>
          ))}
        </div>
        <button
          onClick={() => { setEditItem(null); setFormOpen(true); }}
          className="px-3 py-1.5 text-sm rounded bg-accent text-surface font-medium hover:bg-accent-glow"
        >+ Add</button>
      </div>
      <div className="flex-1 overflow-y-auto">
        {tab === 'cameras' && (
          <GearList items={cameras.cameras} getName={c => c.name} getSubtext={c => c.type || ''} getCount={c => c.session_count ?? 0} onEdit={openEdit} onDelete={handleDelete} />
        )}
        {tab === 'lenses' && (
          <GearList items={lenses.lenses} getName={l => l.name} getSubtext={l => [l.focal_length, l.max_aperture].filter(Boolean).join(' ')} getCount={l => l.session_count ?? 0} onEdit={openEdit} onDelete={handleDelete} />
        )}
        {tab === 'filmStocks' && (
          <GearList items={filmStocks.filmStocks} getName={f => f.name} getSubtext={f => [f.manufacturer, f.iso ? `ISO ${f.iso}` : '', f.format].filter(Boolean).join(' · ')} getCount={f => f.session_count ?? 0} onEdit={openEdit} onDelete={handleDelete} />
        )}
        {tab === 'developers' && (
          <GearList items={developers.developers} getName={d => d.name} getSubtext={d => [d.manufacturer, d.type].filter(Boolean).join(' · ')} getCount={d => d.session_count ?? 0} onEdit={openEdit} onDelete={handleDelete} />
        )}
      </div>
      <GearForm
        open={formOpen}
        onClose={() => { setFormOpen(false); setEditItem(null); }}
        onSave={handleSave}
        tab={tab}
        initial={editItem as Record<string, string | number | null> | undefined}
      />
    </div>
  );
}
