import { ReactNode } from 'react';
import {
  Flame,
  LayoutDashboard,
  Mountain,
  RefreshCw,
  Trees,
} from 'lucide-react';
import { ModuleKey } from '../../types/operations';
import { PWAInstallButton } from '../common/PWAInstallButton';

export interface NavItem {
  key: ModuleKey;
  label: string;
  labelEn: string;
  icon: typeof LayoutDashboard;
  accentColor: string;
  badgeColor: string;
}

export const NAV_ITEMS: NavItem[] = [
  {
    key: 'dashboard',
    label: 'Global Dashboard',
    labelEn: 'လုပ်ငန်းအကျဉ်းချုပ်',
    icon: LayoutDashboard,
    accentColor: '#94a3b8',
    badgeColor: 'bg-slate-100 text-slate-800',
  },
  {
    key: 'forest',
    label: 'ထင်းကားမှတ်တမ်း',
    labelEn: 'Forest',
    icon: Trees,
    accentColor: '#10b981',
    badgeColor: 'bg-emerald-50 text-emerald-700 border border-emerald-200/60',
  },
  {
    key: 'lime-kiln',
    label: 'ထုံးဖို မှတ်တမ်း',
    labelEn: 'Lime Kiln',
    icon: Flame,
    accentColor: '#f59e0b',
    badgeColor: 'bg-amber-50 text-amber-700 border border-amber-200/60',
  },
  {
    key: 'stone-mine',
    label: 'ကျောက်စာရင်း',
    labelEn: 'Stone Mine',
    icon: Mountain,
    accentColor: '#3b82f6',
    badgeColor: 'bg-blue-50 text-blue-700 border border-blue-200/60',
  },
];

interface AppShellProps {
  activeModule: ModuleKey;
  onSelectModule: (key: ModuleKey) => void;
  onGlobalRefresh?: () => void;
  isRefreshing?: boolean;
  children: ReactNode;
}

export function AppShell({
  activeModule,
  onSelectModule,
  onGlobalRefresh,
  isRefreshing = false,
  children,
}: AppShellProps) {
  const currentItem = NAV_ITEMS.find((item) => item.key === activeModule) ?? NAV_ITEMS[0];

  const handleSelect = (key: ModuleKey) => {
    onSelectModule(key);
  };

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink text-[14px]">
      {/* Main Content Area (Full width without sidebar) */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex items-center justify-between gap-4 ops-glass border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-2.5 shrink-0 shadow-xs">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="min-w-0 flex flex-col gap-1.5">
              <div className="min-w-0 flex items-center gap-2.5 text-[15px] font-bold text-slate-900">
                {activeModule !== 'dashboard' && (
                  <>
                    <button
                      type="button"
                      onClick={() => onSelectModule('dashboard')}
                      className="hidden sm:inline text-slate-500 hover:text-slate-900 font-medium cursor-pointer whitespace-nowrap leading-[1.4] transition-colors"
                    >
                      Operations
                    </button>
                    <span className="hidden sm:inline text-slate-300 font-normal" aria-hidden="true">
                      /
                    </span>
                  </>
                )}
                <div className="flex items-center gap-2 min-w-0">
                  <span className="mm-truncate">{currentItem.label}</span>
                  <span className={`hidden sm:inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide ${currentItem.badgeColor}`}>
                    {currentItem.labelEn}
                  </span>
                </div>
              </div>

              {/* Shortcuts to the remaining pages with icons and custom short labels */}
              <nav
                aria-label="Quick page shortcuts"
                className="flex items-center gap-2 flex-wrap"
              >
                {NAV_ITEMS.filter((item) => item.key !== activeModule).map((item) => {
                  const Icon = item.icon;
                  const shortLabel =
                    item.key === 'dashboard'
                      ? 'Dashboard'
                      : item.key === 'lime-kiln'
                      ? 'ထုံးဖို'
                      : item.key === 'stone-mine'
                      ? 'ကျောက်'
                      : item.key === 'forest'
                      ? 'ထင်း'
                      : item.label;

                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => handleSelect(item.key)}
                      title={item.label}
                      aria-label={item.label}
                      className="h-7 inline-flex items-center gap-1.5 rounded-lg border border-slate-200/90 bg-white px-2.5 hover:bg-slate-50 hover:border-slate-300 hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer shrink-0"
                    >
                      <Icon
                        className="w-3.5 h-3.5 shrink-0"
                        style={{ color: item.accentColor }}
                        strokeWidth={2}
                      />
                      <span className="text-[12px] font-semibold text-slate-700 whitespace-nowrap">
                        {shortLabel}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton />
            {onGlobalRefresh && (
              <button
                type="button"
                onClick={onGlobalRefresh}
                disabled={isRefreshing}
                className="h-10 inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 sm:px-4 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-60 transition-all shadow-xs whitespace-nowrap shrink-0 cursor-pointer"
                title="Refresh data from Supabase"
                aria-label="Reload data"
              >
                <RefreshCw className={`w-4 h-4 text-slate-500 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
                <span className="hidden sm:inline">Reload</span>
              </button>
            )}
          </div>
        </header>

        {/* Viewport Body */}
        <main className="flex-1 w-full px-3 sm:px-6 lg:px-8 py-5 sm:py-7 max-w-[1480px] mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
