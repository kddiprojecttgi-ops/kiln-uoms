import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react';
import { SortDirection } from '../../types/operations';

interface SortHeaderButtonProps {
  label: string;
  active: boolean;
  direction: SortDirection;
  onClick: () => void;
  align?: 'left' | 'right';
}

export function SortHeaderButton({
  label,
  active,
  direction,
  onClick,
  align = 'left',
}: SortHeaderButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group min-h-[26px] inline-flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap leading-[1.5] ${
        active ? 'text-indigo-600 font-extrabold' : 'text-slate-500 hover:text-slate-900'
      } ${align === 'right' ? 'justify-end w-full' : ''}`}
      title="အစီအစဉ်ပြောင်းရန်"
    >
      <span>{label}</span>
      {active ? (
        direction === 'asc' ? (
          <ArrowUp className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
        ) : (
          <ArrowDown className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
        )
      ) : (
        <ArrowUpDown className="w-3 h-3 text-slate-300 group-hover:text-slate-500 shrink-0 transition-colors" />
      )}
    </button>
  );
}
