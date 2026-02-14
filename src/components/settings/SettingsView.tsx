import { useState } from 'react';
import * as cmd from '../../lib/commands';
import type { Theme, TempUnit } from '../../types';

interface Props {
  theme: Theme;
  onThemeChange: (t: Theme) => void;
  tempUnit: TempUnit;
  onTempUnitChange: (u: TempUnit) => void;
}

export default function SettingsView({ theme, onThemeChange, tempUnit, onTempUnitChange }: Props) {
  const [exportStatus, setExportStatus] = useState('');
  const [importStatus, setImportStatus] = useState('');

  const handleExport = async () => {
    try {
      const json = await cmd.exportDatabase();
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `silver_journal_export_${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setExportStatus('Export saved!');
      setTimeout(() => setExportStatus(''), 3000);
    } catch (e) {
      setExportStatus(`Export failed: ${e}`);
    }
  };

  const handleImport = async () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = async () => {
      const file = input.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        await cmd.importDatabase(text);
        setImportStatus('Import complete! Restart the app to see changes.');
      } catch (e) {
        setImportStatus(`Import failed: ${e}`);
      }
    };
    input.click();
  };

  return (
    <div className="flex-1 overflow-y-auto p-6">
      <div className="max-w-lg mx-auto space-y-6">
        <h1 className="text-lg font-semibold text-text">Settings</h1>

        <section className="bg-surface-alt border border-border rounded-lg p-4 space-y-4">
          <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Appearance</h2>
          <div className="flex items-center justify-between">
            <span className="text-sm text-text">Theme</span>
            <div className="flex gap-1">
              <button
                onClick={() => onThemeChange('dark')}
                className={`px-3 py-1 text-xs rounded ${theme === 'dark' ? 'bg-accent text-surface' : 'border border-border text-text-secondary hover:bg-surface-hover'}`}
              >Dark</button>
              <button
                onClick={() => onThemeChange('light')}
                className={`px-3 py-1 text-xs rounded ${theme === 'light' ? 'bg-accent text-surface' : 'border border-border text-text-secondary hover:bg-surface-hover'}`}
              >Light</button>
            </div>
          </div>
        </section>

        <section className="bg-surface-alt border border-border rounded-lg p-4 space-y-4">
          <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Units</h2>
          <div className="flex items-center justify-between">
            <span className="text-sm text-text">Temperature</span>
            <div className="flex gap-1">
              <button
                onClick={() => onTempUnitChange('C')}
                className={`px-3 py-1 text-xs rounded ${tempUnit === 'C' ? 'bg-accent text-surface' : 'border border-border text-text-secondary hover:bg-surface-hover'}`}
              >Celsius</button>
              <button
                onClick={() => onTempUnitChange('F')}
                className={`px-3 py-1 text-xs rounded ${tempUnit === 'F' ? 'bg-accent text-surface' : 'border border-border text-text-secondary hover:bg-surface-hover'}`}
              >Fahrenheit</button>
            </div>
          </div>
        </section>

        <section className="bg-surface-alt border border-border rounded-lg p-4 space-y-4">
          <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider">Data Management</h2>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-text">Export Data</div>
              <div className="text-xs text-text-muted">Download full database as JSON</div>
            </div>
            <button onClick={handleExport} className="px-3 py-1.5 text-xs rounded border border-border text-text-secondary hover:bg-surface-hover">Export</button>
          </div>
          {exportStatus && <div className="text-xs text-success">{exportStatus}</div>}
          <div className="border-t border-border-subtle pt-3 flex items-center justify-between">
            <div>
              <div className="text-sm text-text">Import Data</div>
              <div className="text-xs text-danger">Warning: replaces all existing data</div>
            </div>
            <button onClick={handleImport} className="px-3 py-1.5 text-xs rounded border border-border text-text-secondary hover:bg-surface-hover">Import</button>
          </div>
          {importStatus && <div className="text-xs text-accent">{importStatus}</div>}
        </section>

        <section className="bg-surface-alt border border-border rounded-lg p-4">
          <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-2">About</h2>
          <div className="text-sm text-text">Silver Journal</div>
          <div className="text-xs text-text-muted">Version 0.1.0</div>
          <div className="text-xs text-text-muted mt-1">A development results and learning tracker for analog film photographers.</div>
          <div className="text-xs text-text-muted mt-2">
            <a href="https://github.com/dragontpe/silver-journal" target="_blank" rel="noopener noreferrer" className="text-accent hover:text-accent-glow underline">
              GitHub
            </a>
            <span className="mx-2">·</span>
            <span>MIT License</span>
          </div>
        </section>
      </div>
    </div>
  );
}
