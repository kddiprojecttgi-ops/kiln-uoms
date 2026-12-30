import { RefreshCw } from 'lucide-react';

interface ErrorBannerProps {
  title: string;
  description: string;
  retryLabel?: string;
  onRetry?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
  tone?: 'warning' | 'error';
}

export function ErrorBanner({
  title,
  description,
  retryLabel,
  onRetry,
  secondaryLabel,
  onSecondary,
  tone = 'warning',
}: ErrorBannerProps) {
  const palette =
    tone === 'error'
      ? 'bg-red-50/90 border-red-200/80 text-red-900'
      : 'bg-amber-50/90 border-amber-200/80 text-amber-950';

  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border px-5 py-4 shadow-2xs ops-fade-in ${palette}`}
      role="alert"
    >
      <div className="min-w-0">
        <p className="text-[14px] font-bold leading-[1.5]">{title}</p>
        <p className="text-[13px] opacity-85 mt-0.5 leading-[1.6] break-words">{description}</p>
      </div>
      {(onRetry || onSecondary) && (
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          {secondaryLabel && onSecondary && (
            <button
              type="button"
              onClick={onSecondary}
              className="h-9 px-3.5 text-[13px] font-semibold rounded-xl border border-current/20 bg-white/80 hover:bg-white transition-all shadow-2xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              {secondaryLabel}
            </button>
          )}
          {retryLabel && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="h-9 inline-flex items-center gap-1.5 px-3.5 text-[13px] font-semibold rounded-xl bg-slate-900 text-white hover:bg-indigo-600 transition-all shadow-2xs whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5 shrink-0" />
              {retryLabel}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
