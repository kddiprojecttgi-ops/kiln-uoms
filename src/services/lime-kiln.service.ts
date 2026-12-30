import {
  DropdownOption,
  LimeKilnOptionCategory,
  LimeKilnOptionsMap,
  LimeKilnRecord,
  StorageMode,
} from '../types/operations';
import { formatSupabaseError, getSupabaseClient, readLocalJson, writeLocalJson } from './supabase';

export const LIME_KILN_TABLES = {
  records: 'lime_kiln_records',
  options: 'kiln_dropdown_options',
} as const;

export const LIME_KILN_STORAGE_KEYS = {
  records: 'lime_kiln_records_v1',
  options: 'lime_kiln_options_v1',
} as const;

export interface LimeKilnLoadResult {
  records: LimeKilnRecord[];
  options: LimeKilnOptionsMap;
  storageMode: Exclude<StorageMode, 'connecting'>;
  error: string | null;
}

function createEmptyOptions(): LimeKilnOptionsMap {
  return { truck: [], forest: [], kiln: [], wood_retreive: [] };
}

function groupOptions(rows: DropdownOption[]): LimeKilnOptionsMap {
  const map = createEmptyOptions();
  rows.forEach((item) => {
    const cat = item.category as LimeKilnOptionCategory;
    if (cat === 'truck' || cat === 'forest' || cat === 'kiln' || cat === 'wood_retreive') {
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

export function loadLimeKilnFromLocal(): LimeKilnLoadResult {
  const records = readLocalJson<LimeKilnRecord[]>(LIME_KILN_STORAGE_KEYS.records, []);
  const rawOptions = readLocalJson<Partial<LimeKilnOptionsMap>>(LIME_KILN_STORAGE_KEYS.options, {});
  return {
    records: Array.isArray(records) ? records : [],
    options: {
      truck: Array.isArray(rawOptions.truck) ? rawOptions.truck : [],
      forest: Array.isArray(rawOptions.forest) ? rawOptions.forest : [],
      kiln: Array.isArray(rawOptions.kiln) ? rawOptions.kiln : [],
      wood_retreive: Array.isArray(rawOptions.wood_retreive) ? rawOptions.wood_retreive : [],
    },
    storageMode: 'local',
    error: null,
  };
}

/**
 * Loads Lime Kiln records (including the live `wood_retreive` column) and
 * dropdown options from Supabase. Mirrors snapshot into original localStorage keys.
 */
export async function fetchLimeKilnData(signal?: AbortSignal): Promise<LimeKilnLoadResult> {
  const supabase = getSupabaseClient();
  try {
    let recordsQuery = supabase
      .from(LIME_KILN_TABLES.records)
      .select('id,record_date,truck_number,wood_forest,kiln_number,remarks,wood_retreive,created_at')
      .order('record_date', { ascending: false })
      .order('created_at', { ascending: false });

    let optionsQuery = supabase
      .from(LIME_KILN_TABLES.options)
      .select('id,category,value,created_at')
      .order('created_at', { ascending: true });

    if (signal) {
      recordsQuery = recordsQuery.abortSignal(signal);
      optionsQuery = optionsQuery.abortSignal(signal);
    }

    const [recordsRes, optionsRes] = await Promise.all([recordsQuery, optionsQuery]);

    if (recordsRes.error) throw recordsRes.error;
    if (optionsRes.error) throw optionsRes.error;

    const records = (recordsRes.data ?? []) as LimeKilnRecord[];
    const options = groupOptions((optionsRes.data ?? []) as DropdownOption[]);

    writeLocalJson(LIME_KILN_STORAGE_KEYS.records, records);
    writeLocalJson(LIME_KILN_STORAGE_KEYS.options, options);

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
    const local = loadLimeKilnFromLocal();
    return {
      ...local,
      error: formatSupabaseError(err),
    };
  }
}
