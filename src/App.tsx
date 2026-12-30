import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { ToastProvider } from './components/common/ToastContainer';
import { AppShell } from './components/layout/AppShell';
import { GlobalDashboard } from './modules/dashboard/GlobalDashboard';
import { ModuleKey } from './types/operations';

const ForestModule = lazy(() =>
  import('./modules/forest/ForestModule').then((m) => ({ default: m.ForestModule }))
);
const LimeKilnModule = lazy(() =>
  import('./modules/lime-kiln/LimeKilnModule').then((m) => ({ default: m.LimeKilnModule }))
);
const StoneMineModule = lazy(() =>
  import('./modules/stone-mine/StoneMineModule').then((m) => ({ default: m.StoneMineModule }))
);

const VALID_MODULES: ModuleKey[] = [
  'dashboard',
  'forest',
  'lime-kiln',
  'stone-mine',
];

function readModuleFromHash(): ModuleKey {
  const hash = window.location.hash.replace(/^#\/?/, '').trim() as ModuleKey;
  return VALID_MODULES.includes(hash) ? hash : 'dashboard';
}

function ModuleSuspenseFallback() {
  return (
    <div className="ops-card rounded-2xl overflow-hidden animate-pulse" aria-busy="true">
      <div className="h-14 bg-slate-50 border-b border-slate-100" />
      <div className="divide-y divide-slate-100">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="h-12 px-4 flex items-center gap-4">
            <div className="h-3.5 w-8 rounded-full bg-slate-200/70" />
            <div className="h-3.5 w-28 rounded-full bg-slate-200/70" />
            <div className="h-3.5 w-24 rounded-full bg-slate-200/70" />
            <div className="h-3.5 flex-1 max-w-xs rounded-full bg-slate-200/60" />
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleKey>(() => readModuleFromHash());
  const [refreshSignal, setRefreshSignal] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setActiveModule(readModuleFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const handleSelectModule = useCallback((key: ModuleKey) => {
    setActiveModule(key);
    const targetHash = `#/${key}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const handleGlobalRefresh = useCallback(() => {
    setRefreshSignal((prev) => prev + 1);
  }, []);

  return (
    <ToastProvider>
      <AppShell
        activeModule={activeModule}
        onSelectModule={handleSelectModule}
        onGlobalRefresh={handleGlobalRefresh}
        isRefreshing={isRefreshing}
      >
        {activeModule === 'dashboard' ? (
          <GlobalDashboard
            refreshSignal={refreshSignal}
            onNavigate={handleSelectModule}
            onLoadingChange={setIsRefreshing}
          />
        ) : (
          <Suspense fallback={<ModuleSuspenseFallback />}>
            {activeModule === 'forest' && (
              <ForestModule refreshSignal={refreshSignal} onLoadingChange={setIsRefreshing} />
            )}
            {activeModule === 'lime-kiln' && (
              <LimeKilnModule refreshSignal={refreshSignal} onLoadingChange={setIsRefreshing} />
            )}
            {activeModule === 'stone-mine' && (
              <StoneMineModule refreshSignal={refreshSignal} onLoadingChange={setIsRefreshing} />
            )}
          </Suspense>
        )}
      </AppShell>
    </ToastProvider>
  );
}
