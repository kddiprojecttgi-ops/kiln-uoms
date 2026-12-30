import { ModuleDashboardStat } from '../types/operations';
import { FOREST_STORAGE_KEYS, FOREST_TABLES } from './forest.service';
import { LIME_KILN_STORAGE_KEYS, LIME_KILN_TABLES } from './lime-kiln.service';
import { STONE_MINE_STORAGE_KEYS, STONE_MINE_TABLES } from './stone-mine.service';
import { formatSupabaseError, getSupabaseClient, readLocalJson } from './supabase';

export interface DashboardSnapshot {
  moduleStats: ModuleDashboardStat[];
  loadedAt: string;
}

interface ModuleQueryConfig {
  key: ModuleDashboardStat['key'];
  label: string;
  labelEn: string;
  table: string;
  dateColumn: string;
  storageKey: string;
  color: string;
}

const MODULES: ModuleQueryConfig[] = [
  {
    key: 'forest',
    label: 'ထင်းကားမှတ်တမ်း',
    labelEn: 'Forest',
    table: FOREST_TABLES.records,
    dateColumn: 'record_date',
    storageKey: FOREST_STORAGE_KEYS.records,
    color: '#059669',
  },
  {
    key: 'lime-kiln',
    label: 'ထုံးဖို မှတ်တမ်း',
    labelEn: 'Lime Kiln',
    table: LIME_KILN_TABLES.records,
    dateColumn: 'record_date',
    storageKey: LIME_KILN_STORAGE_KEYS.records,
    color: '#d97706',
  },
  {
    key: 'stone-mine',
    label: 'ကျောက်စာရင်း',
    labelEn: 'Stone Mine',
    table: STONE_MINE_TABLES.records,
    dateColumn: 'record_date',
    storageKey: STONE_MINE_STORAGE_KEYS.records,
    color: '#2563eb',
  },
];

function readLatestLocalDate(storageKey: string, dateColumn: string): string | null {
  const rows = readLocalJson<Array<Record<string, unknown>>>(storageKey, []);
  if (!Array.isArray(rows) || rows.length === 0) return null;
  let latest: string | null = null;
  for (const row of rows) {
    const val = row?.[dateColumn];
    if (typeof val === 'string' && val.trim()) {
      if (!latest || val.localeCompare(latest) > 0) {
        latest = val;
      }
    }
  }
  return latest;
}

/**
 * Fetches ONLY the single latest record date per module table in parallel.
 */
export async function fetchDashboardSnapshot(signal?: AbortSignal): Promise<DashboardSnapshot> {
  const supabase = getSupabaseClient();

  const results = await Promise.allSettled(
    MODULES.map((mod) => {
      let query = supabase
        .from(mod.table)
        .select(mod.dateColumn)
        .order(mod.dateColumn, { ascending: false })
        .limit(1);
      if (signal && typeof query.abortSignal === 'function') {
        query = query.abortSignal(signal);
      }
      return query;
    })
  );

  const moduleStats: ModuleDashboardStat[] = MODULES.map((mod, idx) => {
    const res = results[idx];
    const isError = res.status === 'rejected' || Boolean(res.value.error);

    if (isError) {
      const errorMsg =
        res.status === 'rejected'
          ? formatSupabaseError(res.reason)
          : formatSupabaseError(res.value.error);
      const cachedDate = readLatestLocalDate(mod.storageKey, mod.dateColumn);
      return {
        key: mod.key,
        label: mod.label,
        labelEn: mod.labelEn,
        latestDate: cachedDate,
        error: errorMsg,
        isCached: Boolean(cachedDate),
        color: mod.color,
      };
    }

    const firstRow = (res.value.data?.[0] ?? null) as Record<string, unknown> | null;
    const rawDate = firstRow?.[mod.dateColumn];
    return {
      key: mod.key,
      label: mod.label,
      labelEn: mod.labelEn,
      latestDate: typeof rawDate === 'string' && rawDate.trim() ? rawDate : null,
      error: null,
      isCached: false,
      color: mod.color,
    };
  });

  return {
    moduleStats,
    loadedAt: new Date().toISOString(),
  };
}
