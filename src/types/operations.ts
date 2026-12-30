/**
 * Shared TypeScript types strictly mirroring the live Supabase table schemas
 * across all operational modules.
 */

export type ModuleKey = 'dashboard' | 'forest' | 'lime-kiln' | 'stone-mine';

export type StorageMode = 'connecting' | 'supabase' | 'local';

export type SortDirection = 'asc' | 'desc';

export interface DropdownOption {
  id: string | number;
  category: string;
  value: string;
  created_at?: string;
}

/* -------------------------------------------------------------------------- */
/* Forest (forest_records / forest_dropdown_options)                          */
/* -------------------------------------------------------------------------- */
export interface ForestRecord {
  id: number | string;
  record_date: string;
  truck_number: string;
  wood_forest: string;
  kiln_number: string;
  remarks: string;
  created_at?: string;
}

export type ForestOptionCategory = 'truck' | 'forest' | 'kiln';

export type ForestOptionsMap = Record<ForestOptionCategory, DropdownOption[]>;

/* -------------------------------------------------------------------------- */
/* Lime Kiln (lime_kiln_records / kiln_dropdown_options)                      */
/* -------------------------------------------------------------------------- */
export interface LimeKilnRecord {
  id: number | string;
  record_date: string;
  truck_number: string;
  wood_forest: string;
  kiln_number: string;
  remarks: string;
  wood_retreive?: string;
  created_at?: string;
}

export type LimeKilnOptionCategory = 'truck' | 'forest' | 'kiln' | 'wood_retreive';

export type LimeKilnOptionsMap = Record<LimeKilnOptionCategory, DropdownOption[]>;

/* -------------------------------------------------------------------------- */
/* Stone Mine (stone_records / stone_dorpdown_options -> stone_dropdown_options) */
/* -------------------------------------------------------------------------- */
export interface StoneRecord {
  id: number | string;
  record_date: string;
  truck_number: string;
  quarry_name: string;
  stone_size: string;
  kyin: string;
  kiln_number: string;
  remark: string;
  created_at?: string;
}

export type StoneOptionCategory =
  | 'truck_number'
  | 'quarry_name'
  | 'stone_size'
  | 'kyin'
  | 'kiln_number';

export type StoneOptionsMap = Record<StoneOptionCategory, DropdownOption[]>;

/* -------------------------------------------------------------------------- */
/* Global Dashboard                                                           */
/* -------------------------------------------------------------------------- */
export interface ModuleDashboardStat {
  key: Exclude<ModuleKey, 'dashboard'>;
  label: string;
  labelEn: string;
  latestDate: string | null;
  error: string | null;
  isCached?: boolean;
  color: string;
}
