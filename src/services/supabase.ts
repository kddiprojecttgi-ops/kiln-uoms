import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Shared Supabase configuration for all four operational modules.
 * Reads from Vite environment variables first, with the existing project's
 * public publishable key as fallback for preview environments.
 *
 * Security note: Only the public publishable (anon) key is used here.
 * Never place a service_role key in client-side code.
 */
export const SUPABASE_URL: string =
  (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ||
  'https://dpieotagixxxxsdwwxud.supabase.co';

export const SUPABASE_PUBLISHABLE_KEY: string =
  (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
  'sb_publishable_hkLzRA2IBEpTKNNACgU9Zw_lx5i7MPp';

export const REQUEST_TIMEOUT_MS = 15000;

/**
 * Fetch wrapper adding a request timeout while honoring caller AbortSignals.
 */
async function fetchWithTimeout(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(new Error('Request timed out')), REQUEST_TIMEOUT_MS);

  const externalSignal = init?.signal;
  const onExternalAbort = () => controller.abort(externalSignal?.reason);
  if (externalSignal) {
    if (externalSignal.aborted) {
      clearTimeout(timeoutId);
      throw new DOMException('Aborted', 'AbortError');
    }
    externalSignal.addEventListener('abort', onExternalAbort, { once: true });
  }

  try {
    return await fetch(input, {
      ...init,
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

let sharedClient: SupabaseClient | null = null;

/**
 * Returns the single shared Supabase client instance.
 * Auth persistence is disabled to match the existing anonymous read-only design.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!sharedClient) {
    sharedClient = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
      global: {
        fetch: fetchWithTimeout,
        headers: {
          apikey: SUPABASE_PUBLISHABLE_KEY,
        },
      },
    });
  }
  return sharedClient;
}

/**
 * Centralized, non-sensitive error message extractor.
 */
export function formatSupabaseError(error: unknown): string {
  if (!error) return 'Unknown database connection error';
  if (typeof error === 'string') return error;
  if (error instanceof DOMException && error.name === 'AbortError') {
    return 'Request cancelled or timed out';
  }
  if (error instanceof Error) {
    const msg = error.message || 'Network request failed';
    return msg.replace(/sb_publishable_[A-Za-z0-9_-]+/g, '[redacted-key]');
  }
  if (typeof error === 'object' && 'message' in error) {
    const raw = String((error as { message?: unknown }).message ?? 'Database error');
    return raw.replace(/sb_publishable_[A-Za-z0-9_-]+/g, '[redacted-key]');
  }
  return 'Unable to reach Supabase';
}

/**
 * Safe JSON reader for legacy localStorage fallback keys.
 */
export function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as T;
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * Safe JSON writer for legacy localStorage mirror snapshots.
 */
export function writeLocalJson<T>(key: string, value: T): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
