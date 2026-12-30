import { ChevronLeft, ChevronRight } from 'lucide-react';
import { buildPageNumbers } from '../../utils/format';

interface PaginationBarProps {
  currentPage: number;
  totalItems: number;
  pageSize?: number;
  onPageChange: (page: number) => void;
  prevLabel?: string;
  nextLabel?: string;
}

export function PaginationBar({
  currentPage,
  totalItems,
  pageSize = 50,
  onPageChange,
  prevLabel = 'ရှေ့စာမျက်နှာ',
  nextLabel = 'နောက်စာမျက်နှာ',
}: PaginationBarProps) {
  if (totalItems <= pageSize) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * pageSize + 1;
  const end = Math.min(safePage * pageSize, totalItems);
  const pages = buildPageNumbers(safePage, totalPages);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 bg-white text-[14px]">
      <p className="text-[13px] text-slate-500 tabular-nums leading-[1.55] font-medium">
        စာမျက်နှာ <span className="font-bold text-slate-900">{safePage}</span> / {totalPages}
        <span className="mx-2 text-slate-300" aria-hidden="true">·</span>
        {start}–{end} / {totalItems} ခု
      </p>

      <div className="flex items-center gap-1.5 flex-wrap justify-center">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(safePage - 1)}
          className="h-9 inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-2xs whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 shrink-0 text-slate-500" />
          <span>{prevLabel}</span>
        </button>

        <div className="flex items-center gap-1">
          {pages.map((p, idx) =>
            p === 'ellipsis' ? (
              <span key={`e-${idx}`} className="w-6 text-center text-[13px] text-slate-400">
                …
              </span>
            ) : (
              <button
                key={p}
                type="button"
                onClick={() => onPageChange(p)}
                aria-current={p === safePage ? 'page' : undefined}
                className={`min-w-[36px] h-9 px-2 rounded-xl text-[13px] font-bold tabular-nums transition-all cursor-pointer ${
                  p === safePage
                    ? 'bg-slate-900 text-white shadow-md shadow-slate-900/10'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs'
                }`}
              >
                {p}
              </button>
            )
          )}
        </div>

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(safePage + 1)}
          className="h-9 inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 text-[13px] font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-2xs whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>{nextLabel}</span>
          <ChevronRight className="w-4 h-4 shrink-0 text-slate-500" />
        </button>
      </div>
    </div>
  );
}
