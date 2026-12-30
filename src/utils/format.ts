const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;

const MYANMAR_DIGITS: Record<string, string> = {
  '၀': '0',
  '၁': '1',
  '၂': '2',
  '၃': '3',
  '၄': '4',
  '၅': '5',
  '၆': '6',
  '၇': '7',
  '၈': '8',
  '၉': '9',
};

/**
 * Formats ISO date string (YYYY-MM-DD or full ISO timestamp) as DD-MMM-YYYY.
 * Matches all four original applications' display convention (e.g. 20-Jan-2026).
 */
export function formatDisplayDate(input: string | null | undefined): string {
  if (!input) return '—';
  const raw = String(input).trim();
  const ymd = raw.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (ymd) {
    const year = ymd[1];
    const monthIdx = Number(ymd[2]) - 1;
    const day = ymd[3];
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${day}-${MONTHS_SHORT[monthIdx]}-${year}`;
    }
  }
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return raw;
  const day = String(d.getDate()).padStart(2, '0');
  const month = MONTHS_SHORT[d.getMonth()];
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
}

/**
 * Formats ISO timestamp string for Truck List (DD-MMM-YYYY HH:mm).
 * Preserves local rendering of delivery_date timestamps.
 */
export function formatDisplayDateTime(input: string | null | undefined): string {
  if (!input) return '—';
  const raw = String(input).trim();
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return formatDisplayDate(raw);
  const day = String(d.getDate()).padStart(2, '0');
  const month = MONTHS_SHORT[d.getMonth()];
  const year = d.getFullYear();
  const hasTime = raw.includes('T') || raw.includes(':');
  if (!hasTime) return `${day}-${month}-${year}`;
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${day}-${month}-${year} ${hours}:${minutes}`;
}

/**
 * Extracts normalized YYYY-MM-DD portion from a date or timestamp string.
 */
export function toIsoDateOnly(input: string | null | undefined): string {
  if (!input) return '';
  const raw = String(input).trim();
  const m = raw.match(/^(\d{4}-\d{2}-\d{2})/);
  if (m) return m[1];
  const d = new Date(raw);
  if (Number.isNaN(d.getTime())) return '';
  const y = d.getFullYear();
  const mo = String(d.getMonth() + 1).padStart(2, '0');
  const da = String(d.getDate()).padStart(2, '0');
  return `${y}-${mo}-${da}`;
}

/**
 * Natural numeric-aware string comparison matching Stone Mine & Truck List sorting.
 */
export function compareAscending(a: string | number | null | undefined, b: string | number | null | undefined): number {
  return String(a ?? '').localeCompare(String(b ?? ''), undefined, {
    numeric: true,
    sensitivity: 'base',
  });
}

/**
 * Original Truck List tonnage parser — strips non-ASCII-numeric characters.
 * Preserved intentionally so computed totals match the original report-truck-list behavior.
 */
export function parseTonnageValue(val: string | number | null | undefined): number {
  const cleaned = String(val ?? '').replace(/[^0-9.-]/g, '');
  const num = parseFloat(cleaned);
  return Number.isFinite(num) ? num : 0;
}

/**
 * Formats total tonnage matching report-truck-list's computeTotalTonnage().
 */
export function computeTotalTonnage(records: Array<{ tonnage: string }>): number {
  const sum = records.reduce((acc, rec) => acc + parseTonnageValue(rec.tonnage), 0);
  return Math.round(sum * 100) / 100;
}

/**
 * Computes total kyin for Stone Mine (non-destructive summary enhancement).
 */
export function computeTotalKyin(records: Array<{ kyin: string }>): number {
  const sum = records.reduce((acc, rec) => {
    const normalized = String(rec.kyin ?? '')
      .replace(/[၀-၉]/g, (ch) => MYANMAR_DIGITS[ch] ?? ch)
      .replace(/[^0-9.-]/g, '');
    const num = parseFloat(normalized);
    return acc + (Number.isFinite(num) ? num : 0);
  }, 0);
  return Math.round(sum * 100) / 100;
}

/**
 * Builds pagination page numbers with ellipsis windowing matching all 4 original apps.
 */
export function buildPageNumbers(currentPage: number, totalPages: number): Array<number | 'ellipsis'> {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p++) pages.push(p);
  if (end < totalPages - 1) pages.push('ellipsis');
  pages.push(totalPages);
  return pages;
}

/**
 * Compares two records by date descending, then created_at/id descending.
 */
export function compareDateDesc(
  a: { date: string; createdAt?: string; id: string | number },
  b: { date: string; createdAt?: string; id: string | number }
): number {
  const tA = new Date(a.date).getTime();
  const tB = new Date(b.date).getTime();
  if (!Number.isNaN(tA) && !Number.isNaN(tB) && tA !== tB) {
    return tB - tA;
  }
  const dCmp = String(b.date).localeCompare(String(a.date));
  if (dCmp !== 0) return dCmp;
  if (a.createdAt && b.createdAt && a.createdAt !== b.createdAt) {
    return String(b.createdAt).localeCompare(String(a.createdAt));
  }
  const nA = Number(a.id);
  const nB = Number(b.id);
  if (Number.isFinite(nA) && Number.isFinite(nB)) return nB - nA;
  return String(b.id).localeCompare(String(a.id));
}
