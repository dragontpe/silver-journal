import { useState, useEffect } from 'react';
import FilterBar from './FilterBar';
import ResultsTable from './ResultsTable';
import CompareView from '../sessions/CompareView';
import { useCameras, useFilmStocks, useDevelopers, useTags } from '../../hooks/useDatabase';
import * as cmd from '../../lib/commands';
import type { DevSession, SessionFilters, TempUnit } from '../../types';

interface Props {
  tempUnit: TempUnit;
}

export default function LookupView({ tempUnit }: Props) {
  const [filters, setFilters] = useState<SessionFilters>({});
  const [results, setResults] = useState<DevSession[]>([]);
  const [comparing, setComparing] = useState<DevSession[] | null>(null);

  const cameras = useCameras();
  const filmStocks = useFilmStocks();
  const developers = useDevelopers();
  const tags = useTags();

  useEffect(() => {
    cmd.searchSessions(filters).then(setResults);
  }, [filters]);

  if (comparing) {
    return <CompareView sessions={comparing} tempUnit={tempUnit} onClose={() => setComparing(null)} />;
  }

  return (
    <div className="flex flex-col h-full">
      <FilterBar
        filters={filters}
        onChange={setFilters}
        cameras={cameras.cameras}
        filmStocks={filmStocks.filmStocks}
        developers={developers.developers}
        tags={tags.tags}
      />
      <ResultsTable sessions={results} onCompare={setComparing} />
    </div>
  );
}
