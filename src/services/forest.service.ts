import {
  DropdownOption,
  ForestOptionCategory,
  ForestOptionsMap,
  ForestRecord,
  StorageMode,
} from '../types/operations';
import { formatSupabaseError, getSupabaseClient, readLocalJson, writeLocalJson } from './supabase';

export const FOREST_TABLES = {
  records: 'forest_records',
  options: 'forest_dropdown_options',
} as const;

export const FOREST_STORAGE_KEYS = {
  records: 'forest_records_v1',
  options: 'forest_dropdown_options_v1',
} as const;

export interface ForestLoadResult {
  records: ForestRecord[];
  options: ForestOptionsMap;
  storageMode: Exclude<StorageMode, 'connecting'>;
  error: string | null;
}

function createEmptyOptions(): ForestOptionsMap {
  return { truck: [], forest: [], kiln: [] };
}

function groupOptions(rows: DropdownOption[]): ForestOptionsMap {
  const map = createEmptyOptions();
  rows.forEach((item) => {
    const cat = item.category as ForestOptionCategory;
    if (cat === 'truck' || cat === 'forest' || cat === 'kiln') {
      map[cat].push({
        id: item.id,
        category: item.category,
        value: String(item.value ?? ''),
        created_at: item.created_at,
      });
    }
  });
  return map;
}

export function loadForestFromLocal(): ForestLoadResult {
  const records = readLocalJson<ForestRecord[]>(FOREST_STORAGE_KEYS.records, []);
  const rawOptions = readLocalJson<Partial<ForestOptionsMap>>(FOREST_STORAGE_KEYS.options, {});
  return {
    records: Array.isArray(records) ? records : [],
    options: {
      truck: Array.isArray(rawOptions.truck) ? rawOptions.truck : [],
      forest: Array.isArray(rawOptions.forest) ? rawOptions.forest : [],
      kiln: Array.isArray(rawOptions.kiln) ? rawOptions.kiln : [],
    },
    storageMode: 'local',
    error: null,
  };
}

/**
 * Loads Forest records and dropdown options from Supabase.
 * Mirrors latest snapshot into original localStorage keys for offline resilience.
 */
export async function fetchForestData(signal?: AbortSignal): Promise<ForestLoadResult> {
  const supabase = getSupabaseClient();
  try {
    let recordsQuery = supabase
      .from(FOREST_TABLES.records)
      .select('id,record_date,truck_number,wood_forest,kiln_number,remarks,created_at')
      .order('record_date', { ascending: false })
      .order('created_at', { ascending: false });

    let optionsQuery = supabase
      .from(FOREST_TABLES.options)
      .select('id,category,value,created_at')
      .order('created_at', { ascending: true });

    if (signal) {
      recordsQuery = recordsQuery.abortSignal(signal);
      optionsQuery = optionsQuery.abortSignal(signal);
    }

    const [recordsRes, optionsRes] = await Promise.all([recordsQuery, optionsQuery]);

    if (recordsRes.error) throw recordsRes.error;
    if (optionsRes.error) throw optionsRes.error;

    const records = (recordsRes.data ?? []) as ForestRecord[];
    const options = groupOptions((optionsRes.data ?? []) as DropdownOption[]);

    writeLocalJson(FOREST_STORAGE_KEYS.records, records);
    writeLocalJson(FOREST_STORAGE_KEYS.options, options);

    return {
      records,
      options,
      storageMode: 'supabase',
      error: null,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    const local = loadForestFromLocal();
    return {
      ...local,
      error: formatSupabaseError(err),
    };
  }
}
