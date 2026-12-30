interface DateColumnFilterProps {
  filterDate?: string;
  onFilterDateChange?: (value: string) => void;
  showExactDate?: boolean;
  filterStart: string;
  onFilterStartChange: (value: string) => void;
  filterEnd: string;
  onFilterEndChange: (value: string) => void;
  startLabel?: string;
  endLabel?: string;
}

const BASE_INPUT_CLASS =
  'w-[144px] h-[32px] rounded-xl border px-2 text-[13px] font-medium tabular-nums transition-all shadow-2xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600';

/**
 * Shared vertical date filter stack rendered inside table headers.
 * Keeps date picker boxes strictly right-aligned with uniform width while
 * letting the parent column title and data cells remain left-aligned.
 */
export function DateColumnFilter({
  filterDate = '',
  onFilterDateChange,
  showExactDate = true,
  filterStart,
  onFilterStartChange,
  filterEnd,
  onFilterEndChange,
  startLabel = 'Start date',
  endLabel = 'End date',
}: DateColumnFilterProps) {
  const getInputClass = (hasValue: boolean) =>
    `${BASE_INPUT_CLASS} ${
      hasValue
        ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950'
        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
    }`;

  return (
    <div className="flex flex-col items-end gap-1.5">
      {showExactDate && onFilterDateChange && (
        <input
          type="date"
          value={filterDate}
          onChange={(e) => onFilterDateChange(e.target.value)}
          aria-label="Filter by exact date"
          className={getInputClass(Boolean(filterDate))}
        />
      )}
      <label className="flex items-center justify-end gap-1.5">
        <span className="text-[13px] font-medium text-slate-500 shrink-0">မှ</span>
        <input
          type="date"
          value={filterStart}
          max={filterEnd || undefined}
          onChange={(e) => onFilterStartChange(e.target.value)}
          aria-label={startLabel}
          className={getInputClass(Boolean(filterStart))}
        />
      </label>
      <label className="flex items-center justify-end gap-1.5">
        <span className="text-[13px] font-medium text-slate-500 shrink-0">ထိ</span>
        <input
          type="date"
          value={filterEnd}
          min={filterStart || undefined}
          onChange={(e) => onFilterEndChange(e.target.value)}
          aria-label={endLabel}
          className={getInputClass(Boolean(filterEnd))}
        />
      </label>
    </div>
  );
}
