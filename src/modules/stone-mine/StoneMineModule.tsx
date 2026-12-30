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
import { useToast } from '../../components/common/ToastContainer';
import { useModuleData } from '../../hooks/useModuleData';
import {
  fetchStoneMineData,
  STONE_MINE_SETUP_SQL,
  STONE_MINE_TABLES,
} from '../../services/stone-mine.service';
import { SortDirection, StoneOptionsMap, StoneRecord } from '../../types/operations';
import {
  compareAscending,
  compareDateDesc,
  computeTotalKyin,
  formatDisplayDate,
  toIsoDateOnly,
} from '../../utils/format';

const PAGE_SIZE = 50;
const EMPTY_OPTIONS: StoneOptionsMap = {
  truck_number: [],
  quarry_name: [],
  stone_size: [],
  kyin: [],
  kiln_number: [],
};

type StoneSortCol =
  | 'record_date'
  | 'truck_number'
  | 'quarry_name'
  | 'stone_size'
  | 'kyin'
  | 'kiln_number'
  | 'remark';

interface StoneMineModuleProps {
  refreshSignal: number;
  onLoadingChange?: (loading: boolean) => void;
}

export function StoneMineModule({ refreshSignal, onLoadingChange }: StoneMineModuleProps) {
  const { showToast } = useToast();
  const { data, storageMode, loadError, isLoading, reload } = useModuleData(
    async (signal) => {
      const res = await fetchStoneMineData(signal);
      return {
        storageMode: res.storageMode,
        error: res.error,
        data: {
          records: res.records,
          options: res.options,
          dropdownTableUsed: res.dropdownTableUsed,
        },
      };
    },
    refreshSignal,
    onLoadingChange
  );

  const records = data?.records ?? [];
  const options = data?.options ?? EMPTY_OPTIONS;
  const dropdownTableUsed = data?.dropdownTableUsed ?? STONE_MINE_TABLES.primaryOptions;

  const [filterDate, setFilterDate] = useState('');
  const [filterStart, setFilterStart] = useState('');
  const [filterEnd, setFilterEnd] = useState('');
  const [filterTrucks, setFilterTrucks] = useState<string[]>([]);
  const [filterQuarries, setFilterQuarries] = useState<string[]>([]);
  const [filterSizes, setFilterSizes] = useState<string[]>([]);
  const [filterKyins, setFilterKyins] = useState<string[]>([]);
  const [filterKilns, setFilterKilns] = useState<string[]>([]);
  const [filterRemarks, setFilterRemarks] = useState<string[]>([]);

  const [sortCol, setSortCol] = useState<StoneSortCol>('record_date');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState<StoneRecord | null>(null);

  const optionLists = useMemo(() => {
    const buildCat = (
      cat: 'truck_number' | 'quarry_name' | 'stone_size' | 'kyin' | 'kiln_number'
    ) => {
      const set = new Set<string>();
      options[cat].forEach((o) => {
        if (o.value.trim()) set.add(o.value.trim());
      });
      records.forEach((r) => {
        const val = String(r[cat] ?? '').trim();
        if (val) set.add(val);
      });
      return Array.from(set).sort(compareAscending);
    };

    const remarkSet = new Set<string>();
    records.forEach((r) => {
      const val = String(r.remark ?? '').trim();
      if (val) remarkSet.add(val);
    });

    return {
      truck_number: buildCat('truck_number'),
      quarry_name: buildCat('quarry_name'),
      stone_size: buildCat('stone_size'),
      kyin: buildCat('kyin'),
      kiln_number: buildCat('kiln_number'),
      remark: Array.from(remarkSet).sort(compareAscending),
    };
  }, [options, records]);

  const filteredAndSorted = useMemo(() => {
    const filtered = records.filter((rec) => {
      const recDate = toIsoDateOnly(rec.record_date);
      if (filterDate && recDate !== filterDate) return false;
      if (!filterDate) {
        if (filterStart && recDate < filterStart) return false;
        if (filterEnd && recDate > filterEnd) return false;
      }
      if (
        filterTrucks.length > 0 &&
        !filterTrucks.includes(String(rec.truck_number ?? '').trim())
      ) {
        return false;
      }
      if (
        filterQuarries.length > 0 &&
        !filterQuarries.includes(String(rec.quarry_name ?? '').trim())
      ) {
        return false;
      }
      if (
        filterSizes.length > 0 &&
        !filterSizes.includes(String(rec.stone_size ?? '').trim())
      ) {
        return false;
      }
      if (filterKyins.length > 0 && !filterKyins.includes(String(rec.kyin ?? '').trim())) {
        return false;
      }
      if (
        filterKilns.length > 0 &&
        !filterKilns.includes(String(rec.kiln_number ?? '').trim())
      ) {
        return false;
      }
      if (
        filterRemarks.length > 0 &&
        !filterRemarks.includes(String(rec.remark ?? '').trim())
      ) {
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
    filterQuarries,
    filterSizes,
    filterKyins,
    filterKilns,
    filterRemarks,
    sortCol,
    sortDir,
  ]);

  const totalKyin = useMemo(() => computeTotalKyin(filteredAndSorted), [filteredAndSorted]);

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
    if (filterQuarries.length > 0) parts.push(`ကျောက်ကွင်း: ${filterQuarries.join(', ')}`);
    if (filterSizes.length > 0) parts.push(`ကျောက်ဆိုဒ်: ${filterSizes.join(', ')}`);
    if (filterKyins.length > 0) parts.push(`ကျင်း: ${filterKyins.join(', ')}`);
    if (filterKilns.length > 0) parts.push(`ဖိုနံပါတ်: ${filterKilns.join(', ')}`);
    if (filterRemarks.length > 0) parts.push(`မှတ်ချက်: ${filterRemarks.join(', ')}`);
    return parts;
  }, [
    filterDate,
    filterStart,
    filterEnd,
    filterTrucks,
    filterQuarries,
    filterSizes,
    filterKyins,
    filterKilns,
    filterRemarks,
  ]);

  const hasActiveFilters = activeFilterSummary.length > 0;
  const safePage = Math.min(currentPage, Math.max(1, Math.ceil(filteredAndSorted.length / PAGE_SIZE)));
  const visibleRows = filteredAndSorted.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const startIndex = (safePage - 1) * PAGE_SIZE;

  const handleSort = (col: StoneSortCol) => {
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
    setFilterQuarries([]);
    setFilterSizes([]);
    setFilterKyins([]);
    setFilterKilns([]);
    setFilterRemarks([]);
    setCurrentPage(1);
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(STONE_MINE_SETUP_SQL);
      showToast('SQL Code ကို Clipboard သို့ ကူးယူပြီးပါပြီ။', 'success');
    } catch {
      showToast('SQL Code ကူးယူ၍ မရပါ။', 'error');
    }
  };

  return (
    <div className="space-y-4 text-[14px]">
      {storageMode === 'local' && (
        <ErrorBanner
          title="Supabase ဇယားများ မတွေ့သေးပါ (Local Mode ဖြင့် ယာယီသိမ်းဆည်းနေသည်)"
          description={`သင့် Supabase project တွင် ${STONE_MINE_TABLES.records} နှင့် ${STONE_MINE_TABLES.primaryOptions} ဇယားများ ချိတ်ဆက်၍ မရသေးပါ။ ${loadError ? `(${loadError})` : ''}`}
          retryLabel="ပြန်လည်ချိတ်ဆက်မည်"
          onRetry={() => reload(true)}
          secondaryLabel="SQL Code ကူးယူမည်"
          onSecondary={handleCopySql}
        />
      )}

      <section className="ops-card rounded-2xl overflow-hidden">
        <ActiveFilterBar
          label="စစ်ထုတ်မှု"
          items={activeFilterSummary}
          extraText={`စုစုပေါင်း ${totalKyin} ကျင်း`}
          onClear={clearAllFilters}
        />

        <div className="overflow-x-auto ops-scroll">
          <table className="w-full text-left border-collapse min-w-[820px] text-[14px]">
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
                <th scope="col" className="w-28 px-2.5 py-3 align-top">
                  <div className="space-y-2">
                    <SortHeaderButton
                      label="ကားနံပါတ်"
                      active={sortCol === 'truck_number'}
                      direction={sortDir}
                      onClick={() => handleSort('truck_number')}
                    />
                    <MultiSelectFilter
                      label="ကားနံပါတ် စစ်ရန်"
                      options={optionLists.truck_number}
                      selected={filterTrucks}
                      emptyLabel="ရွေးချယ်စရာ မရှိပါ"
                      onChange={(next) => {
                        setFilterTrucks(next);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </th>
                <th scope="col" className="w-32 px-2.5 py-3 align-top">
                  <div className="space-y-2">
                    <SortHeaderButton
                      label="ကျောက်ကွင်း"
                      active={sortCol === 'quarry_name'}
                      direction={sortDir}
                      onClick={() => handleSort('quarry_name')}
                    />
                    <MultiSelectFilter
                      label="ကျောက်ကွင်း စစ်ရန်"
                      options={optionLists.quarry_name}
                      selected={filterQuarries}
                      emptyLabel="ရွေးချယ်စရာ မရှိပါ"
                      onChange={(next) => {
                        setFilterQuarries(next);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </th>
                <th scope="col" className="w-28 px-2.5 py-3 align-top">
                  <div className="space-y-2">
                    <SortHeaderButton
                      label="ကျောက်ဆိုဒ်"
                      active={sortCol === 'stone_size'}
                      direction={sortDir}
                      onClick={() => handleSort('stone_size')}
                    />
                    <MultiSelectFilter
                      label="ကျောက်ဆိုဒ် စစ်ရန်"
                      options={optionLists.stone_size}
                      selected={filterSizes}
                      emptyLabel="ရွေးချယ်စရာ မရှိပါ"
                      onChange={(next) => {
                        setFilterSizes(next);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </th>
                <th scope="col" className="w-24 px-2.5 py-3 align-top">
                  <div className="space-y-2">
                    <SortHeaderButton
                      label="ကျင်း"
                      active={sortCol === 'kyin'}
                      direction={sortDir}
                      onClick={() => handleSort('kyin')}
                      align="right"
                    />
                    <MultiSelectFilter
                      label="ကျင်း စစ်ရန်"
                      options={optionLists.kyin}
                      selected={filterKyins}
                      emptyLabel="ရွေးချယ်စရာ မရှိပါ"
                      onChange={(next) => {
                        setFilterKyins(next);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </th>
                <th scope="col" className="w-24 px-2.5 py-3 align-top">
                  <div className="space-y-2">
                    <SortHeaderButton
                      label="ဖိုနံပါတ်"
                      active={sortCol === 'kiln_number'}
                      direction={sortDir}
                      onClick={() => handleSort('kiln_number')}
                    />
                    <MultiSelectFilter
                      label="ဖိုနံပါတ် စစ်ရန်"
                      options={optionLists.kiln_number}
                      selected={filterKilns}
                      emptyLabel="ရွေးချယ်စရာ မရှိပါ"
                      onChange={(next) => {
                        setFilterKilns(next);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </th>
                <th scope="col" className="min-w-[120px] px-2.5 py-3 align-top">
                  <div className="space-y-2">
                    <SortHeaderButton
                      label="မှတ်ချက်"
                      active={sortCol === 'remark'}
                      direction={sortDir}
                      onClick={() => handleSort('remark')}
                    />
                    <MultiSelectFilter
                      label="မှတ်ချက် စစ်ရန်"
                      options={optionLists.remark}
                      selected={filterRemarks}
                      emptyLabel="ရွေးချယ်စရာ မရှိပါ"
                      onChange={(next) => {
                        setFilterRemarks(next);
                        setCurrentPage(1);
                      }}
                    />
                  </div>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {isLoading ? (
                <TableSkeleton columns={8} />
              ) : visibleRows.length === 0 ? (
                <tr>
                  <td colSpan={8}>
                    <EmptyState
                      title={
                        hasActiveFilters
                          ? 'ရှာဖွေမှုနှင့် ကိုက်ညီသော မှတ်တမ်း မတွေ့ပါ'
                          : 'မှတ်တမ်း မရှိသေးပါ'
                      }
                      description={
                        hasActiveFilters
                          ? 'စစ်ထုတ်ထားသော စာသားများကို ပြင်ဆင်ပါ သို့မဟုတ် စစ်ထုတ်မှုအားလုံးကို ရှင်းလင်းပါ။'
                          : 'လက်ရှိတွင် ပြသရန် ကျောက်မိုင်းမှတ်တမ်း မရှိသေးပါ။'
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
                      {row.quarry_name || '—'}
                    </td>
                    <td className="px-2.5 py-2.5 text-[14px] text-slate-900 tabular-nums whitespace-nowrap">
                      {row.stone_size || '—'}
                    </td>
                    <td className="px-2.5 py-2.5 text-[14px] text-slate-900 tabular-nums text-right whitespace-nowrap">
                      {row.kyin || '—'}
                    </td>
                    <td className="px-2.5 py-2.5 text-[14px] text-slate-900 tabular-nums text-center whitespace-nowrap">
                      {row.kiln_number || '—'}
                    </td>
                    <td className="px-2.5 py-2.5 text-[14px] text-slate-600 leading-[1.6]">
                      {row.remark || '—'}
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
        title="ကျောက်မိုင်း မှတ်တမ်း အသေးစိတ်"
        subtitle={selectedRecord ? `Record #${selectedRecord.id} · ${STONE_MINE_TABLES.records}` : undefined}
        onClose={() => setSelectedRecord(null)}
        fields={
          selectedRecord
            ? [
                { label: 'ID', value: String(selectedRecord.id), mono: true },
                { label: 'နေ့စွဲ (record_date)', value: formatDisplayDate(selectedRecord.record_date), mono: true },
                { label: 'ကားနံပါတ် (truck_number)', value: selectedRecord.truck_number },
                { label: 'ကျောက်ကွင်း (quarry_name)', value: selectedRecord.quarry_name },
                { label: 'ကျောက်ဆိုဒ် (stone_size)', value: selectedRecord.stone_size, mono: true },
                { label: 'ကျင်း (kyin)', value: selectedRecord.kyin, mono: true },
                { label: 'ဖိုနံပါတ် (kiln_number)', value: selectedRecord.kiln_number, mono: true },
                { label: 'မှတ်ချက် (remark)', value: selectedRecord.remark || '—' },
                { label: 'Dropdown Table Used', value: dropdownTableUsed, mono: true },
                { label: 'Created At', value: selectedRecord.created_at || '—', mono: true },
              ]
            : []
        }
      />
    </div>
  );
}
