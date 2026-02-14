import { useState, useEffect, useCallback } from 'react';
import AppLayout from './components/layout/AppLayout';
import SessionList from './components/sessions/SessionList';
import SessionForm from './components/sessions/SessionForm';
import SessionDetail from './components/sessions/SessionDetail';
import GearManager from './components/gear/GearManager';
import LookupView from './components/lookup/LookupView';
import InsightsView from './components/insights/InsightsView';
import SettingsView from './components/settings/SettingsView';
import { useSessions, useCameras, useLenses, useFilmStocks, useDevelopers } from './hooks/useDatabase';
import { useTheme, useTempUnit } from './hooks/useTheme';
import type { NavPage } from './types';

export default function App() {
  const { theme, setTheme } = useTheme();
  const { unit: tempUnit, setUnit: setTempUnit } = useTempUnit();
  const sessions = useSessions();
  const cameras = useCameras();
  const lenses = useLenses();
  const filmStocks = useFilmStocks();
  const developers = useDevelopers();

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [creating, setCreating] = useState(false);
  const [searchText, setSearchText] = useState('');

  // Keyboard shortcut: Cmd/Ctrl+N for new session
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'n') {
        e.preventDefault();
        setCreating(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleSessionCreated = useCallback((id: number) => {
    setCreating(false);
    setSelectedId(id);
    sessions.reload();
  }, [sessions]);

  const handleSessionDeleted = useCallback(() => {
    setSelectedId(null);
    sessions.reload();
  }, [sessions]);

  const renderPage = (page: NavPage) => {
    switch (page) {
      case 'sessions':
        return (
          <div className="flex flex-1 overflow-hidden">
            <SessionList
              sessions={sessions.sessions}
              selectedId={selectedId}
              onSelect={id => { setCreating(false); setSelectedId(id); }}
              onNew={() => { setSelectedId(null); setCreating(true); }}
              searchText={searchText}
              onSearchChange={setSearchText}
            />
            <div className="flex-1 flex flex-col overflow-hidden">
              {creating ? (
                <SessionForm onSave={handleSessionCreated} onCancel={() => setCreating(false)} />
              ) : selectedId ? (
                <SessionDetail
                  key={selectedId}
                  sessionId={selectedId}
                  cameras={cameras.cameras}
                  lenses={lenses.lenses}
                  filmStocks={filmStocks.filmStocks}
                  developers={developers.developers}
                  tempUnit={tempUnit}
                  onDeleted={handleSessionDeleted}
                  onUpdated={sessions.reload}
                />
              ) : (
                <div className="flex-1 flex items-center justify-center text-text-muted text-sm">
                  <div className="text-center">
                    <div className="text-3xl mb-2 opacity-30">◉</div>
                    <div>Select a session or create a new one</div>
                    <div className="text-xs mt-1 mono">Ctrl+N / Cmd+N</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      case 'lookup':
        return <LookupView tempUnit={tempUnit} />;
      case 'gear':
        return <GearManager />;
      case 'insights':
        return <InsightsView />;
      case 'settings':
        return (
          <SettingsView
            theme={theme}
            onThemeChange={setTheme}
            tempUnit={tempUnit}
            onTempUnitChange={setTempUnit}
          />
        );
    }
  };

  return <AppLayout>{renderPage}</AppLayout>;
}
