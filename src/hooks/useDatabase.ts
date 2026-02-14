import { useState, useEffect, useCallback } from 'react';
import * as cmd from '../lib/commands';
import type { Camera, Lens, FilmStock, Developer, DevSession, Tag } from '../types';

export function useCameras() {
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    setCameras(await cmd.getCameras());
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);
  return { cameras, loading, reload };
}

export function useLenses() {
  const [lenses, setLenses] = useState<Lens[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    setLenses(await cmd.getLenses());
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);
  return { lenses, loading, reload };
}

export function useFilmStocks() {
  const [filmStocks, setFilmStocks] = useState<FilmStock[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    setFilmStocks(await cmd.getFilmStocks());
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);
  return { filmStocks, loading, reload };
}

export function useDevelopers() {
  const [developers, setDevelopers] = useState<Developer[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    setDevelopers(await cmd.getDevelopers());
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);
  return { developers, loading, reload };
}

export function useSessions() {
  const [sessions, setSessions] = useState<DevSession[]>([]);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    setSessions(await cmd.getSessions());
    setLoading(false);
  }, []);

  useEffect(() => { reload(); }, [reload]);
  return { sessions, loading, reload };
}

export function useTags() {
  const [tags, setTags] = useState<Tag[]>([]);
  const reload = useCallback(async () => {
    setTags(await cmd.getTags());
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return { tags, reload };
}
