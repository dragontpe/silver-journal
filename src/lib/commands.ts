import { invoke } from '@tauri-apps/api/core';
import type {
  Camera, Lens, FilmStock, Developer, DevSession, Tag,
  SessionFilters, SessionStats, ComboStats, RatingAggregate, MonthCount,
} from '../types';

// Cameras
export const createCamera = (data: Partial<Camera>) => invoke<number>('create_camera', { data });
export const getCameras = () => invoke<Camera[]>('get_cameras');
export const updateCamera = (data: Camera) => invoke<void>('update_camera', { data });
export const deleteCamera = (id: number) => invoke<void>('delete_camera', { id });

// Lenses
export const createLens = (data: Partial<Lens>) => invoke<number>('create_lens', { data });
export const getLenses = () => invoke<Lens[]>('get_lenses');
export const updateLens = (data: Lens) => invoke<void>('update_lens', { data });
export const deleteLens = (id: number) => invoke<void>('delete_lens', { id });

// Film Stocks
export const createFilmStock = (data: Partial<FilmStock>) => invoke<number>('create_film_stock', { data });
export const getFilmStocks = () => invoke<FilmStock[]>('get_film_stocks');
export const updateFilmStock = (data: FilmStock) => invoke<void>('update_film_stock', { data });
export const deleteFilmStock = (id: number) => invoke<void>('delete_film_stock', { id });

// Developers
export const createDeveloper = (data: Partial<Developer>) => invoke<number>('create_developer', { data });
export const getDevelopers = () => invoke<Developer[]>('get_developers');
export const updateDeveloper = (data: Developer) => invoke<void>('update_developer', { data });
export const deleteDeveloper = (id: number) => invoke<void>('delete_developer', { id });

// Sessions
export const createSession = (data: Partial<DevSession>) => invoke<number>('create_session', { data });
export const getSessions = () => invoke<DevSession[]>('get_sessions');
export const getSessionById = (id: number) => invoke<DevSession>('get_session_by_id', { id });
export const updateSession = (data: Partial<DevSession> & { id: number }) => invoke<void>('update_session', { data });
export const deleteSession = (id: number) => invoke<void>('delete_session', { id });

// Search
export const searchSessions = (filters: SessionFilters) => invoke<DevSession[]>('search_sessions', { filters });

// Tags
export const getTags = () => invoke<Tag[]>('get_tags');
export const createTag = (name: string) => invoke<number>('create_tag', { name });
export const addTagToSession = (sessionId: number, tagId: number) => invoke<void>('add_tag_to_session', { sessionId, tagId });
export const removeTagFromSession = (sessionId: number, tagId: number) => invoke<void>('remove_tag_from_session', { sessionId, tagId });

// Insights
export const getSessionStats = () => invoke<SessionStats>('get_session_stats');
export const getFilmDeveloperCombos = () => invoke<ComboStats[]>('get_film_developer_combos');
export const getRatingsByFilm = () => invoke<RatingAggregate[]>('get_ratings_by_film');
export const getRatingsByDeveloper = () => invoke<RatingAggregate[]>('get_ratings_by_developer');
export const getMonthlyCounts = () => invoke<MonthCount[]>('get_monthly_counts');
export const getTopSessions = (limit: number) => invoke<DevSession[]>('get_top_sessions', { limit });

// Smart prefill
export const getLastSessionForCombo = (filmStockId: number, developerId: number) =>
  invoke<DevSession | null>('get_last_session_for_combo', { filmStockId, developerId });

// Data management
export const exportDatabase = () => invoke<string>('export_database');
export const importDatabase = (json: string) => invoke<void>('import_database', { json });
