import { useEffect } from 'react';
import { X } from 'lucide-react';

export interface DetailField {
  label: string;
  value: string;
  mono?: boolean;
}

interface RecordDetailModalProps {
  open: boolean;
  title: string;
  subtitle?: string;
  fields: DetailField[];
  onClose: () => void;
}

export function RecordDetailModal({
  open,
  title,
  subtitle,
  fields,
  onClose,
}: RecordDetailModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 text-[14px] ops-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden ops-pop-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-5 bg-slate-50/50">
          <div className="min-w-0">
            <h3 className="text-[16px] font-extrabold text-slate-900 leading-[1.4]">{title}</h3>
            {subtitle && (
              <p className="text-[12px] text-slate-500 font-semibold mt-1 tabular-nums">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 inline-flex items-center justify-center rounded-xl text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 transition-colors cursor-pointer shrink-0"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <dl className="divide-y divide-slate-100 max-h-[65vh] overflow-y-auto ops-scroll px-6 py-2">
          {fields.map((field) => (
            <div key={field.label} className="grid grid-cols-5 gap-4 py-3.5 items-baseline">
              <dt className="col-span-2 text-slate-500 text-[13px] font-semibold leading-[1.55]">
                {field.label}
              </dt>
              <dd
                className={`col-span-3 text-slate-900 text-[14px] font-medium break-words leading-[1.6] ${
                  field.mono ? 'tabular-nums' : ''
                }`}
              >
                {field.value || '—'}
              </dd>
            </div>
          ))}
        </dl>

        <div className="flex justify-end border-t border-slate-100 bg-slate-50/50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-5 text-[13px] font-bold rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-300 transition-all shadow-2xs cursor-pointer"
          >
            ပိတ်မည်
          </button>
        </div>
      </div>
    </div>
  );
}
