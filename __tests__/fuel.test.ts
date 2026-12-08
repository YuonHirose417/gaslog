import {
  filterByVehicle,
  lastMonths,
  monthlyTotals,
  normalizeVehicleName,
  parseAmount,
  parseNumber,
  resolveVehicleFilter,
  sortNewestFirst,
} from '@/domain/fuel';
import { reachedVehicleLimit } from '@/features/premium/limits';
import type { FillUp } from '@/domain/types';

function fill(partial: Partial<FillUp> & Pick<FillUp, 'id' | 'date'>): FillUp {
  return {
    vehicleId: 'default',
    amountYen: 5000,
    isFull: true,
    memo: null,
    createdAt: `${partial.date}T00:00:00.000Z`,
    updatedAt: `${partial.date}T00:00:00.000Z`,
    ...partial,
  };
}

describe('parseNumber', () => {
  it('全角・カンマを受け付ける', () => {
    expect(parseNumber('６，０００')).toBe(6000);
    expect(parseNumber('35.2')).toBe(35.2);
  });
  it('数値でなければ null', () => {
    expect(parseNumber('')).toBeNull();
    expect(parseNumber('abc')).toBeNull();
    expect(parseNumber('.')).toBeNull();
  });
});

describe('parseAmount', () => {
  it('円に丸める', () => {
    expect(parseAmount('5,500')).toBe(5500);
    expect(parseAmount('5500.4')).toBe(5500);
  });
  it('0 や空は null', () => {
    expect(parseAmount('0')).toBeNull();
    expect(parseAmount('')).toBeNull();
  });
});

describe('sortNewestFirst', () => {
  it('日付の新しい順、同じ日は作成の新しい順', () => {
    const sorted = sortNewestFirst([
      fill({ id: 'a', date: '2026-11-01' }),
      fill({ id: 'b', date: '2026-12-01', createdAt: '2026-12-01T01:00:00.000Z' }),
      fill({ id: 'c', date: '2026-12-01', createdAt: '2026-12-01T02:00:00.000Z' }),
    ]);
    expect(sorted.map((f) => f.id)).toEqual(['c', 'b', 'a']);
  });
});

describe('monthlyTotals', () => {
  it('月ごとに合計し、給油のない月は 0', () => {
    const months = lastMonths('2026-12', 3);
    expect(months).toEqual(['2026-10', '2026-11', '2026-12']);
    const totals = monthlyTotals(
      [
        fill({ id: 'a', date: '2026-12-01', amountYen: 3000 }),
        fill({ id: 'b', date: '2026-12-20', amountYen: 4000 }),
        fill({ id: 'c', date: '2026-10-05', amountYen: 5000 }),
        fill({ id: 'd', date: '2025-12-05', amountYen: 9999 }),
      ],
      months,
    );
    expect(totals.map((t) => t.amountYen)).toEqual([5000, 0, 7000]);
    expect(totals[2].count).toBe(2);
  });
  it('年をまたいで月を数える', () => {
    expect(lastMonths('2027-01', 3)).toEqual(['2026-11', '2026-12', '2027-01']);
  });
});

describe('車ごと', () => {
  const items = [
    fill({ id: 'a', date: '2026-12-01', vehicleId: 'car1' }),
    fill({ id: 'b', date: '2026-12-02', vehicleId: 'car2' }),
  ];
  it('選んだ車の記録だけにする', () => {
    expect(filterByVehicle(items, 'car2').map((f) => f.id)).toEqual(['b']);
    expect(filterByVehicle(items, 'all')).toHaveLength(2);
  });
  it('消えた車・1台だけのときは「すべて」に戻す', () => {
    const cars = [{ id: 'car1' }, { id: 'car2' }];
    expect(resolveVehicleFilter('car2', cars)).toBe('car2');
    expect(resolveVehicleFilter('gone', cars)).toBe('all');
    expect(resolveVehicleFilter('car1', [{ id: 'car1' }])).toBe('all');
  });
  it('名前は前後の空白を除き、空なら null', () => {
    expect(normalizeVehicleName('  軽トラ ')).toBe('軽トラ');
    expect(normalizeVehicleName('   ')).toBeNull();
  });
  it('無料版は1台まで、プレミアムは無制限', () => {
    expect(reachedVehicleLimit(1, false)).toBe(true);
    expect(reachedVehicleLimit(0, false)).toBe(false);
    expect(reachedVehicleLimit(5, true)).toBe(false);
  });
});
