import { addDays, format, parseISO } from 'date-fns';

export function toDateString(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function todayString(): string {
  return toDateString(new Date());
}

export function shiftDate(date: string, days: number): string {
  return toDateString(addDays(parseISO(date), days));
}

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

/** 2026/12/03（木） */
export function formatDate(date: string): string {
  const d = parseISO(date);
  return `${format(d, 'yyyy/MM/dd')}（${WEEKDAYS[d.getDay()]}）`;
}

/** 12/03 */
export function formatShortDate(date: string): string {
  return format(parseISO(date), 'M/d');
}

/** 2026年12月 */
export function formatMonth(month: string): string {
  const [y, m] = month.split('-').map(Number);
  return `${y}年${m}月`;
}

export function formatYen(value: number): string {
  return `¥${Math.round(value).toLocaleString('ja-JP')}`;
}

export function formatNumber(value: number, digits = 0): string {
  return value.toLocaleString('ja-JP', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}
