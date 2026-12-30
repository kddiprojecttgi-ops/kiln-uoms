import { RotateCcw } from 'lucide-react';

interface ActiveFilterBarProps {
  label: string;
  items: string[];
  extraText?: string;
  onClear: () => void;
}

/**
 * Compact active-filter summary strip with a clear-all button.
 * Shared across all four operational ledger tables.
 */
export function ActiveFilterBar({ label, items, extraText, onClear }: ActiveFilterBarProps) {
  if (items.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 px-4 sm:px-5 py-2.5 bg-indigo-50/60 border-b border-indigo-100 text-[13px] text-slate-700 leading-[1.6] ops-fade-in">
      <div className="min-w-0">
        <span className="font-bold text-indigo-900">{label} - </span>
        <span>{items.join(' · ')}</span>
        {extraText && (
          <span className="font-bold text-indigo-900 tabular-nums"> · {extraText}</span>
        )}
      </div>
      <button
        type="button"
        onClick={onClear}
        className="h-8 inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3 text-[13px] font-semibold text-indigo-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 transition-all shadow-2xs whitespace-nowrap shrink-0 cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5 shrink-0" />
        <span>စစ်ထုတ်မှု ရှင်းမည်</span>
      </button>
    </div>
  );
}
