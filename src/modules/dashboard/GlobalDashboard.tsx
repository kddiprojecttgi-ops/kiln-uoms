import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Calendar, Flame, Mountain, Trees, Truck } from 'lucide-react';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { DashboardSnapshot, fetchDashboardSnapshot } from '../../services/dashboard.service';
import { ModuleKey } from '../../types/operations';
import { formatDisplayDate } from '../../utils/format';

const MODULE_ICONS: Record<Exclude<ModuleKey, 'dashboard'>, typeof Trees> = {
  forest: Trees,
  'lime-kiln': Flame,
  'stone-mine': Mountain,
};

interface GlobalDashboardProps {
  refreshSignal: number;
  onNavigate: (module: ModuleKey) => void;
  onLoadingChange?: (loading: boolean) => void;
}

export function GlobalDashboard({
  refreshSignal,
  onNavigate,
  onLoadingChange,
}: GlobalDashboardProps) {
  const [snapshot, setSnapshot] = useState<DashboardSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fatalError, setFatalError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);
  const onLoadingChangeRef = useRef(onLoadingChange);
  onLoadingChangeRef.current = onLoadingChange;

  const loadSnapshot = useCallback(async () => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++reqSeqRef.current;

    setIsLoading(true);
    onLoadingChangeRef.current?.(true);
    setFatalError(null);
    try {
      const data = await fetchDashboardSnapshot(controller.signal);
      if (seq !== reqSeqRef.current || controller.signal.aborted) return;
      setSnapshot(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      if (seq === reqSeqRef.current) {
        setFatalError(err instanceof Error ? err.message : 'Unable to load dashboard data');
      }
    } finally {
      if (seq === reqSeqRef.current) {
        setIsLoading(false);
        onLoadingChangeRef.current?.(false);
      }
    }
  }, []);

  useEffect(() => {
    loadSnapshot();
    return () => {
      abortRef.current?.abort();
    };
  }, [loadSnapshot, refreshSignal]);

  const unavailableCount =
    snapshot?.moduleStats.filter((m) => m.error !== null && !m.isCached).length ?? 0;

  return (
    <div className="space-y-6 text-[14px]">
      {fatalError && (
        <ErrorBanner
          tone="error"
          title="Dashboard ဒေတာ ရယူ၍ မရပါ"
          description={fatalError}
          retryLabel="ပြန်လည်ကြိုးစားမည်"
          onRetry={loadSnapshot}
        />
      )}

      {!fatalError && unavailableCount > 0 && (
        <ErrorBanner
          tone="warning"
          title={`ဇယား ${unavailableCount} ခု ယာယီချိတ်ဆက်၍ မရပါ`}
          description="ကျန်ရှိသော ဇယားများ၏ နောက်ဆုံးရက်စွဲများကို ဆက်လက်ပြသထားပါသည်။"
          retryLabel="ပြန်ချိတ်မည်"
          onRetry={loadSnapshot}
        />
      )}

      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6" aria-label="Operations Modules">
        {isLoading && !snapshot
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="ops-card rounded-2xl p-6 sm:p-7 space-y-5 animate-pulse min-h-[156px]"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="space-y-2">
                    <div className="h-5 w-36 rounded-full bg-slate-200/80" />
                    <div className="h-3.5 w-20 rounded-full bg-slate-200/60" />
                  </div>
                  <div className="w-12 h-12 rounded-2xl bg-slate-200/70" />
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <div className="h-4 w-40 rounded-full bg-slate-200/70" />
                  <div className="h-9 w-24 rounded-xl bg-slate-200/70" />
                </div>
              </div>
            ))
          : snapshot?.moduleStats.map((stat) => {
              const Icon = MODULE_ICONS[stat.key];
              const dateText =
                stat.error && !stat.latestDate
                  ? 'Connection error'
                  : stat.latestDate
                  ? `နောက်ဆုံးရက်: ${formatDisplayDate(stat.latestDate)}`
                  : 'မှတ်တမ်း မရှိသေးပါ';

              return (
                <button
                  key={stat.key}
                  type="button"
                  onClick={() => onNavigate(stat.key)}
                  className="group ops-card rounded-2xl p-6 sm:p-7 text-left hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-lg hover:shadow-slate-900/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer flex flex-col justify-between gap-6 relative overflow-hidden"
                >
                  <div
                    className="absolute -top-6 -right-6 w-32 h-32 rounded-full pointer-events-none opacity-[0.07] group-hover:scale-110 transition-transform duration-300"
                    style={{ backgroundColor: stat.color }}
                  />

                  <div className="flex items-start justify-between gap-4 w-full relative z-10">
                    <div className="min-w-0">
                      <p className="text-[18px] font-extrabold text-slate-900 mm-truncate">
                        {stat.label}
                      </p>
                      <p className="text-[13px] text-slate-500 font-semibold leading-[1.4] mt-0.5">
                        {stat.labelEn}
                      </p>
                    </div>
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-2xs shrink-0 transition-transform duration-200 group-hover:scale-105"
                      style={{ backgroundColor: `${stat.color}16`, color: stat.color }}
                    >
                      <Icon className="w-6 h-6" strokeWidth={2.2} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-slate-100 relative z-10 flex-wrap sm:flex-nowrap">
                    <div className="flex items-center gap-2 text-slate-600 min-w-0">
                      <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                      <span className="text-[13px] font-medium tabular-nums truncate">
                        {dateText}
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-[13px] font-bold group-hover:bg-indigo-600 transition-colors shadow-xs shrink-0">
                      <span>ဝင်မည်</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                </button>
              );
            })}
      </section>
    </div>
  );
}
