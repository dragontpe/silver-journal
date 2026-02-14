export interface Camera {
  id: number;
  name: string;
  type: string;
  notes: string;
  created_at: string;
  session_count?: number;
}

export interface Lens {
  id: number;
  name: string;
  focal_length: string;
  max_aperture: string;
  notes: string;
  created_at: string;
  session_count?: number;
}

export interface FilmStock {
  id: number;
  name: string;
  manufacturer: string;
  iso: number | null;
  type: string;
  format: string;
  notes: string;
  created_at: string;
  session_count?: number;
}

export interface Developer {
  id: number;
  name: string;
  manufacturer: string;
  type: string;
  stock_dilution: string;
  notes: string;
  created_at: string;
  session_count?: number;
}

export interface DevSession {
  id: number;
  date: string;
  film_stock_id: number | null;
  camera_id: number | null;
  lens_id: number | null;
  developer_id: number | null;
  roll_number: string;
  roll_title: string;
  dilution: string;
  target_time: string;
  target_temp: number | null;
  target_iso: number | null;
  push_pull: string;
  agitation: string;
  prewash: string;
  actual_time: string;
  actual_temp: number | null;
  temp_notes: string;
  stop_bath: string;
  fixer: string;
  wash_method: string;
  wetting_agent: string;
  rating: number | null;
  contrast: string;
  grain: string;
  shadow_detail: string;
  highlight_detail: string;
  sharpness: string;
  tonality: string;
  overall_notes: string;
  next_time: string;
  created_at: string;
  updated_at: string;
  // Joined fields for display
  film_stock_name?: string;
  developer_name?: string;
  camera_name?: string;
  lens_name?: string;
  tags?: Tag[];
}

export interface Tag {
  id: number;
  name: string;
}

export interface SessionFilters {
  film_stock_id?: number | null;
  developer_id?: number | null;
  camera_id?: number | null;
  dilution?: string;
  push_pull?: string;
  min_rating?: number | null;
  date_from?: string;
  date_to?: string;
  tag_id?: number | null;
  search?: string;
}

export interface SessionStats {
  total_sessions: number;
  total_rolls: number;
  avg_rating: number | null;
  most_used_film: string;
  most_used_developer: string;
}

export interface ComboStats {
  film_stock_name: string;
  developer_name: string;
  count: number;
  avg_rating: number | null;
}

export interface RatingAggregate {
  name: string;
  count: number;
  avg_rating: number | null;
}

export interface MonthCount {
  month: string;
  count: number;
}

export type NavPage = 'sessions' | 'lookup' | 'gear' | 'insights' | 'settings';
export type GearTab = 'cameras' | 'lenses' | 'filmStocks' | 'developers';
export type Theme = 'dark' | 'light';
export type TempUnit = 'C' | 'F';
