import type { FillUp, MonthlyTotal, Vehicle, VehicleFilter } from './types';

/** 入力欄の文字列を数値にする（全角数字・カンマ・空白を許容）。数値でなければ null */
export function parseNumber(text: string): number | null {
  const normalized = text
    .replace(/[０-９．]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
    .replace(/[,，\s]/g, '');
  if (normalized === '' || !/^\d*\.?\d*$/.test(normalized) || normalized === '.') return null;
  const value = Number(normalized);
  return Number.isFinite(value) ? value : null;
}

/** 入力された金額（円）。正の数でなければ null */
export function parseAmount(text: string): number | null {
  const value = parseNumber(text);
  return value !== null && value > 0 ? Math.round(value) : null;
}

/** 日付の新しい順（同じ日は作成日時の新しい順） */
export function sortNewestFirst(items: readonly FillUp[]): FillUp[] {
  return [...items].sort((a, b) => {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0;
  });
}

export function monthKey(date: string): string {
  return date.slice(0, 7);
}

/** 指定した月（YYYY-MM）から過去 count か月分の月キーを古い順に返す */
export function lastMonths(currentMonth: string, count: number): string[] {
  const [y, m] = currentMonth.split('-').map(Number);
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    result.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return result;
}

/** 月ごとの合計（給油のない月は 0） */
export function monthlyTotals(items: readonly FillUp[], months: readonly string[]): MonthlyTotal[] {
  const map = new Map<string, MonthlyTotal>(
    months.map((month) => [month, { month, amountYen: 0, count: 0 }]),
  );
  for (const item of items) {
    const total = map.get(monthKey(item.date));
    if (!total) continue;
    total.amountYen += item.amountYen;
    total.count += 1;
  }
  return months.map((m) => map.get(m)!);
}

/** 選んでいる車の記録だけにする（'all' ならすべて） */
export function filterByVehicle(items: readonly FillUp[], filter: VehicleFilter): FillUp[] {
  return filter === 'all' ? [...items] : items.filter((f) => f.vehicleId === filter);
}

/** 選んでいた車が消えていたら「すべて」に戻す。車が1台なら常に「すべて」 */
export function resolveVehicleFilter(
  filter: VehicleFilter,
  vehicles: readonly Pick<Vehicle, 'id'>[],
): VehicleFilter {
  if (vehicles.length <= 1) return 'all';
  return filter === 'all' || vehicles.some((v) => v.id === filter) ? filter : 'all';
}

/** 車の名前の入力を整える。空なら null */
export function normalizeVehicleName(text: string): string | null {
  const name = text.trim().slice(0, 20);
  return name === '' ? null : name;
}
