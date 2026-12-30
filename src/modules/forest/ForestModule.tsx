import { useMemo, useState } from 'react';
import { ActiveFilterBar } from '../../components/common/ActiveFilterBar';
import { DateColumnFilter } from '../../components/common/DateColumnFilter';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorBanner } from '../../components/common/ErrorBanner';
import { TableSkeleton } from '../../components/common/LoadingState';
import { MultiSelectFilter } from '../../components/common/MultiSelectFilter';
import { PaginationBar } from '../../components/common/PaginationBar';
import { RecordDetailModal } from '../../components/common/RecordDetailModal';
import { SortHeaderButton } from '../../components/common/SortHeaderButton';
import { useModuleData } from '../../hooks/useModuleData';
import { fetchForestData, FOREST_TABLES } from '../../services/forest.service';
import { ForestOptionsMap, ForestRecord, SortDirection } from '../../types/operations';
import {
  compareAscending,
  compareDateDesc,
  formatDisplayDate,
  toIsoDateOnly,
} from '../../utils/format';

const PAGE_SIZE = 50;
const EMPTY_OPTIONS: ForestOptionsMap = { truck: [], forest: [], kiln: [] };

type ForestSortCol = 'record_date' | 'truck_number' | 'wood_forest' | 'kiln_number' | 'remarks';

interface ForestModuleProps {
  refreshSignal: number;
  onLoadingChange?: (loading: boolean) => void;
}

export function ForestModule({ refreshSignal, onLoadingChange }: ForestModuleProps) {
  const { data, storageMode, loadError, isLoading, reload } = useModuleData(
    async (signal) => {
      const res = await fetchForestData(signal);
      return {
        storageMode: res.storageMode,
        error: res.error,
        data: { records: res.records, options: res.options },
      };
    },
    refreshSignal,
    onLoadingChange
  );

  const records = data?.records ?? [];
  const options = data?.options ?? EMPTY_OPTIONS;

  const [filterDate, setFilterDate] = useState('');
  const [filterStart, setFilterStart] = useState('');
  const [filterEnd, setFilterEnd] = useState('');
  const [filterTrucks, setFilterTrucks] = useState<string[]>([]);
  const [filterForests, setFilterForests] = useState<string[]>([]);
  const [filterKilns, setFilterKilns] = useState<string[]>([]);
  const [filterRemarks, setFilterRemarks] = useState('');

  const [sortCol, setSortCol] = useState<ForestSortCol>('record_date');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<ForestRecord | null>(null);

  const optionLists = useMemo(() => {
    const build = (cat: 'truck' | 'forest' | 'kiln', field: keyof ForestRecord) => {
      const set = new Set<string>();
      options[cat].forEach((o) => {
        if (o.value.trim()) set.add(o.value.trim());
      });
      records.forEach((r) => {
        const val = String(r[field] ?? '').trim();
        if (val) set.add(val);
      });
      return Array.from(set).sort(compareAscending);
    };
    return {
      truck: build('truck', 'truck_number'),
      forest: build('forest', 'wood_forest'),
      kiln: build('kiln', 'kiln_number'),
    };
  }, [options, records]);

  const filteredAndSorted = useMemo(() => {
    const remarksQ = filterRemarks.trim().toLowerCase();
    const filtered = records.filter((rec) => {
      const recDate = toIsoDateOnly(rec.record_date);
      if (filterDate && recDate !== filterDate) return false;
      if (!filterDate) {
        if (filterStart && recDate < filterStart) return false;
        if (filterEnd && recDate > filterEnd) return false;
      }
      if (filterTrucks.length > 0 && !filterTrucks.includes(String(rec.truck_number ?? '').trim())) {
        return false;
      }
      if (filterForests.length > 0 && !filterForests.includes(String(rec.wood_forest ?? '').trim())) {
        return false;
      }
      if (filterKilns.length > 0 && !filterKilns.includes(String(rec.kiln_number ?? '').trim())) {
        return false;
      }
      if (remarksQ && !String(rec.remarks ?? '').toLowerCase().includes(remarksQ)) {
        return false;
      }
      return true;
    });

    filtered.sort((a, b) => {
      if (sortCol === 'record_date') {
        const cmp = compareDateDesc(
          { date: a.record_date, createdAt: a.created_at, id: a.id },
          { date: b.record_date, createdAt: b.created_at, id: b.id }
        );
        return sortDir === 'desc' ? cmp : -cmp;
      }
      const cmp = compareAscending(a[sortCol], b[sortCol]);
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return filtered;
  }, [
    records,
    filterDate,
    filterStart,
    filterEnd,
    filterTrucks,
    filterForests,
    filterKilns,
    filterRemarks,
    sortCol,
    sortDir,
  ]);

  const activeFilterSummary = useMemo(() => {
    const parts: string[] = [];
    if (filterDate) parts.push(`နေ့စွဲ: ${formatDisplayDate(filterDate)}`);
    else if (filterStart || filterEnd) {
      parts.push(
        `နေ့စွဲ: ${filterStart ? formatDisplayDate(filterStart) : '—'} ~ ${
          filterEnd ? formatDisplayDate(filterEnd) : '—'
        }`
      );
    }
    if (filterTrucks.length > 0) parts.push(`ကားနံပါတ်: ${filterTrucks.join(', ')}`);
    if (filterForests.length > 0) parts.push(`ထင်းတော: ${filterForests.join(', ')}`);
    if (filterKilns.length > 0) parts.push(`ဖိုနံပါတ်: ${filterKilns.join(', ')}`);
    if (filterRemarks.trim()) parts.push(`မှတ်ချက်: ${filterRemarks.trim()}`);
    return parts;
  }, [filterDate, filterStart, filterEnd, filterTrucks, filterForests, filterKilns, filterRemarks]);

  const hasActiveFilters = activeFilterSummary.length > 0;
  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE)));
  const visibleRows = filteredAndSorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const startIndex = (safePage - 1) * PAGE_SIZE;

  const handleSort = (col: ForestSortCol) => {
    if (sortCol === col) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(col);
      setSortDir(col === 'record_date' ? 'desc' : 'asc');
    }
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setFilterDate('');
    setFilterStart('');
    setFilterEnd('');
    setFilterTrucks([]);
    setFilterForests([]);
    setFilterKilns([]);
    setFilterRemarks('');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-4 text-[14px]">
      {storageMode === 'local' && (
        <ErrorBanner
          title="Local Storage Mode (ယာယီ)"
          description={`Supabase ဇယားများ (${FOREST_TABLES.records}, ${FOREST_TABLES.options}) ချိတ်ဆက်၍ မရသေးပါ။ ${loadError ? `(${loadError})` : ''} Browser Local Storage မှ ဒေတာများကို ပြသနေပါသည်။`}
          retryLabel="Supabase ပြန်ချိတ်မည်"
          onRetry={() => reload(true)}
        />
      )}

      <section className="ops-card rounded-2xl overflow-hidden">
        <ActiveFilterBar
          label="ပေါင်းစပ်စစ်ထုတ်မှု"
          items={activeFilterSummary}
          onClear={clearAllFilters}
        />

        <div className="overflow-x-auto ops-scroll">
          <table className="w-full text-left border-collapse min-w-[680px] text-[14px]">
            <thead className="bg-slate-50/90 border-b border-slate-200">
              <tr>
                <th scope="col" className="w-11 px-2.5 py-3 text-[12px] font-bold uppercase tracking-wider text-slate-500 text-center align-top">
                  <div className="min-h-[26px] flex items-center justify-center">No</div>
                </th>
                <th scope="col" className="w-[188px] px-2.5 py-3 align-top">
                  <div className="space-y-2">
                    <SortHeaderButton
                      label="နေ့စွဲ"
                      active={sortCol === 'record_date'}
                      direction={sortDir}
                      onClick={() => handleSort('record_date')}
                      align="left"
                    />
                    <DateColumnFilter
                      filterDate={filterDate}
                      onFilterDateChange={(v) => {
                        setFilterDate(v);
                        if (v) {
                          setFilterStart('');
                          setFilterEnd('');
                        }
                        setCurrentPage(1);
                      }}
                      filterStart={filterStart}
                      onFilterStartChange={(v) => {
                        setFilterStart(v);
                        if (v) setFilterDate('');
                        setCurrentPage(1);
                      }}
                      filterEnd={filterEnd}
                      onFilterEndChange={(v) => {
                        setFilterEnd(v);
                        if (v) setFilterDate('');
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </th>
                <th scope="col" className="w-32 px-2.5 py-3 align-top">
                  <div className="space-y-2">
                    <SortHeaderButton
                      label="ကားနံပါတ်"
                      active={sortCol === 'truck_number'}
                      direction={sortDir}
                      onClick={() => handleSort('truck_number')}
                    />
                    <MultiSelectFilter
                      label="Filter by Truck Number"
                      options={optionLists.truck}
                      selected={filterTrucks}
                      onChange={(next) => {
                        setFilterTrucks(next);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </th>
                <th scope="col" className="w-36 px-2.5 py-3 align-top">
                  <div className="space-y-2">
                    <SortHeaderButton
                      label="ထင်းတော"
                      active={sortCol === 'wood_forest'}
                      direction={sortDir}
                      onClick={() => handleSort('wood_forest')}
                    />
                    <MultiSelectFilter
                      label="Filter by Firewood Forest"
                      options={optionLists.forest}
                      selected={filterForests}
                      onChange={(next) => {
                        setFilterForests(next);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </th>
                <th scope="col" className="w-28 px-2.5 py-3 align-top">
                  <div className="space-y-2">
                    <SortHeaderButton
                      label="ဖိုနံပါတ်"
                      active={sortCol === 'kiln_number'}
                      direction={sortDir}
                      onClick={() => handleSort('kiln_number')}
                    />
                    <MultiSelectFilter
                      label="Filter by Kiln Number"
                      options={optionLists.kiln}
                      selected={filterKilns}
                      onChange={(next) => {
                        setFilterKilns(next);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </th>
                <th scope="col" className="min-w-[140px] px-2.5 py-3 align-top">
                  <div className="space-y-2">
                    <SortHeaderButton
                      label="မှတ်ချက်"
                      active={sortCol === 'remarks'}
                      direction={sortDir}
                      onClick={() => handleSort('remarks')}
                    />
                    <input
                      type="search"
                      value={filterRemarks}
                      onChange={(e) => {
                        setFilterRemarks(e.target.value);
                        setCurrentPage(1);
                      }}
                      placeholder="မှတ်ချက် ရှာရန်..."
                      aria-label="Search by Remarks"
                      className={`w-full h-[32px] rounded-xl border px-2.5 text-[13px] font-medium placeholder:text-slate-400 transition-all shadow-2xs focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 ${
                        filterRemarks.trim()
                          ? 'border-indigo-600 bg-indigo-50/70 text-indigo-950'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading ? (
                <TableSkeleton columns={6} />
              ) : visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      title={
                        hasActiveFilters
                          ? 'ရှာဖွေမှုနှင့် ကိုက်ညီသော မှတ်တမ်း မတွေ့ပါ'
                          : 'မှတ်တမ်း မရှိသေးပါ'
                      }
                      description={
                        hasActiveFilters
                          ? 'စစ်ထုတ်ထားသော စာသားများကို ပြန်လည်ရှင်းလင်းပြီး ထပ်မံကြည့်ရှုပါ။'
                          : 'လက်ရှိတွင် ထင်းကားမှတ်တမ်းများ မရှိသေးပါ။'
                      }
                      actionLabel={hasActiveFilters ? 'စစ်ထုတ်မှု ရှင်းမည်' : undefined}
                      onAction={hasActiveFilters ? clearAllFilters : undefined}
                    />
                  </td>
                </tr>
              ) : (
                visibleRows.map((row, idx) => (
                  <tr
                    key={`${row.id}-${idx}`}
                    onClick={() => setSelectedRecord(row)}
                    className="hover:bg-indigo-50/40 transition-colors cursor-pointer"
                  >
                    <td className="px-2.5 py-2.5 text-[13px] text-slate-400 tabular-nums text-center">
                      {startIndex + idx + 1}
                    </td>
                    <td className="px-2.5 py-2.5 text-[14px] text-slate-900 tabular-nums whitespace-nowrap text-left">
                      {formatDisplayDate(row.record_date)}
                    </td>
                    <td className="px-2.5 py-2.5 text-[14px] text-slate-700 whitespace-nowrap leading-[1.6]">
                      {row.truck_number || '—'}
                    </td>
                    <td className="px-2.5 py-2.5 text-[14px] text-slate-700 leading-[1.6]">
                      {row.wood_forest || '—'}
                    </td>
                    <td className="px-2.5 py-2.5 text-[14px] text-slate-900 tabular-nums text-center whitespace-nowrap">
                      {row.kiln_number || '—'}
                    </td>
                    <td className="px-2.5 py-2.5 text-[14px] text-slate-600 leading-[1.6]">
                      {row.remarks || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {!isLoading && (
          <PaginationBar
            currentPage={safePage}
            totalItems={filteredAndSorted.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        )}
      </section>

      <RecordDetailModal
        open={selectedRecord !== null}
        title="ထင်းကားမှတ်တမ်း အသေးစိတ်"
        subtitle={selectedRecord ? `Record #${selectedRecord.id} · ${FOREST_TABLES.records}` : undefined}
        onClose={() => setSelectedRecord(null)}
        fields={
          selectedRecord
            ? [
                { label: 'ID', value: String(selectedRecord.id), mono: true },
                { label: 'နေ့စွဲ (record_date)', value: formatDisplayDate(selectedRecord.record_date), mono: true },
                { label: 'ကားနံပါတ် (truck_number)', value: selectedRecord.truck_number },
                { label: 'ထင်းတော (wood_forest)', value: selectedRecord.wood_forest },
                { label: 'ဖိုနံပါတ် (kiln_number)', value: selectedRecord.kiln_number, mono: true },
                { label: 'မှတ်ချက် (remarks)', value: selectedRecord.remarks || '—' },
                { label: 'Created At', value: selectedRecord.created_at || '—', mono: true },
              ]
            : []
        }
      />
    </div>
  );
}
