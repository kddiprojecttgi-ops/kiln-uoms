import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../components/common/ToastContainer';
import { StorageMode } from '../types/operations';

interface ModuleLoadPayload<TData> {
  storageMode: Exclude<StorageMode, 'connecting'>;
  error: string | null;
  data: TData;
}

/**
 * Shared async loader for all 4 operational modules.
 * Manages AbortController cancellation, race-condition sequence guarding,
 * loading state, and Supabase reconnect notifications cleanly in one place.
 */
export function useModuleData<TData>(
  fetcher: (signal: AbortSignal) => Promise<ModuleLoadPayload<TData>>,
  refreshSignal: number,
  onLoadingChange?: (loading: boolean) => void
) {
  const { showToast } = useToast();
  const [data, setData] = useState<TData | null>(null);
  const [storageMode, setStorageMode] = useState<StorageMode>('connecting');
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);
  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const onLoadingChangeRef = useRef(onLoadingChange);
  onLoadingChangeRef.current = onLoadingChange;

  const reload = useCallback(
    async (showReconnectToast = false) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      const seq = ++reqSeqRef.current;

      setIsLoading(true);
      onLoadingChangeRef.current?.(true);
      setStorageMode('connecting');

      try {
        const result = await fetcherRef.current(controller.signal);
        if (seq !== reqSeqRef.current || controller.signal.aborted) return;
        setData(result.data);
        setStorageMode(result.storageMode);
        setLoadError(result.error);
        if (showReconnectToast && result.storageMode === 'supabase') {
          showToast('Supabase နှင့် အောင်မြင်စွာ ချိတ်ဆက်ပြီးပါပြီ။', 'success');
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
      } finally {
        if (seq === reqSeqRef.current) {
          setIsLoading(false);
          onLoadingChangeRef.current?.(false);
        }
      }
    },
    [showToast]
  );

  useEffect(() => {
    reload(refreshSignal > 0);
    return () => {
      abortRef.current?.abort();
    };
  }, [reload, refreshSignal]);

  return { data, storageMode, loadError, isLoading, reload };
}
