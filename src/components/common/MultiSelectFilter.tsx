import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Search } from 'lucide-react';

interface MultiSelectFilterProps {
  label: string;
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  allLabel?: string;
  emptyLabel?: string;
  selectedCountTemplate?: (count: number) => string;
}

/**
 * Accessible checkbox multi-select dropdown rendered via a fixed Portal so
 * it never clips inside horizontal-scrolling data tables.
 */
export function MultiSelectFilter({
  label,
  options,
  selected,
  onChange,
  allLabel = 'အားလုံး',
  emptyLabel = 'စာရင်းမရှိပါ',
  selectedCountTemplate = (count) => `${count} ခု ရွေးထား`,
}: MultiSelectFilterProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 240,
  });

  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const updatePosition = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const width = Math.max(230, Math.min(300, rect.width + 64));
    const maxLeft = Math.max(8, window.innerWidth - width - 8);
    const left = Math.min(Math.max(8, rect.left), maxLeft);
    const spaceBelow = window.innerHeight - rect.bottom;
    const top = spaceBelow < 270 && rect.top > 270 ? rect.top - 266 : rect.bottom + 4;
    setCoords({ top, left, width });
  };

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !triggerRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const handleScroll = (e: Event) => {
      if (menuRef.current?.contains(e.target as Node)) return;
      updatePosition();
    };
    const handleResize = () => updatePosition();

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    window.addEventListener('scroll', handleScroll, true);
    window.addEventListener('resize', handleResize);

    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
      window.removeEventListener('scroll', handleScroll, true);
      window.removeEventListener('resize', handleResize);
    };
  }, [open]);

  const filteredOptions = search.trim()
    ? options.filter((opt) => opt.toLowerCase().includes(search.trim().toLowerCase()))
    : options;

  const isAllSelected = selected.length === 0;
  const triggerText = isAllSelected
    ? allLabel
    : selected.length === 1
    ? selected[0]
    : selectedCountTemplate(selected.length);

  const toggleValue = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((v) => v !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        title={selected.length > 0 ? selected.join(', ') : label}
        className={`w-full h-[32px] flex items-center justify-between gap-1 rounded-xl border px-2.5 text-[13px] font-medium transition-all cursor-pointer shadow-2xs ${
          !isAllSelected
            ? 'border-indigo-600 bg-indigo-50/80 text-indigo-900 ring-2 ring-indigo-500/20'
            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
        }`}
      >
        <span className="mm-truncate text-left flex-1">{triggerText}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180 text-indigo-600' : ''
          }`}
        />
      </button>

      {open &&
        createPortal(
          <div
            ref={menuRef}
            role="dialog"
            aria-label={label}
            style={{ top: coords.top, left: coords.left, width: coords.width }}
            className="fixed z-[90] rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden text-[14px] ops-pop-in"
          >
            {options.length > 7 && (
              <div className="p-2.5 border-b border-slate-100 bg-slate-50/50">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="ရှာရန်..."
                    className="w-full h-9 rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-[13px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 shadow-2xs"
                  />
                </div>
              </div>
            )}

            <div className="max-h-60 overflow-y-auto ops-scroll p-2 space-y-1">
              <label className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold text-slate-900 hover:bg-slate-50 cursor-pointer border-b border-slate-100 mb-1">
                <input
                  type="checkbox"
                  checked={isAllSelected}
                  onChange={() => onChange([])}
                  className="accent-indigo-600 w-4 h-4 rounded shrink-0"
                />
                <span className="leading-[1.55]">{allLabel}</span>
              </label>

              {filteredOptions.length === 0 ? (
                <p className="px-3 py-4 text-[13px] text-slate-400 text-center leading-[1.55]">
                  {emptyLabel}
                </p>
              ) : (
                filteredOptions.map((opt) => {
                  const checked = selected.includes(opt);
                  return (
                    <label
                      key={opt}
                      className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] cursor-pointer transition-colors ${
                        checked
                          ? 'bg-indigo-50/80 text-indigo-950 font-semibold'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleValue(opt)}
                        className="accent-indigo-600 w-4 h-4 rounded shrink-0"
                      />
                      <span className="mm-truncate flex-1" title={opt}>
                        {opt}
                      </span>
                    </label>
                  );
                })
              )}
            </div>

            {selected.length > 0 && (
              <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-[13px]">
                <span className="text-slate-500 tabular-nums leading-[1.5] font-medium">
                  {selectedCountTemplate(selected.length)}
                </span>
                <button
                  type="button"
                  onClick={() => onChange([])}
                  className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline cursor-pointer leading-[1.5]"
                >
                  ရှင်းမည်
                </button>
              </div>
            )}
          </div>,
          document.body
        )}
    </>
  );
}
