import type { FillUp, FillUpInput, Vehicle } from '@/domain/types';

import { getDb } from './client';

type FillUpRow = {
  id: string;
  vehicle_id: string;
  date: string;
  amount_yen: number;
  is_full: number;
  memo: string | null;
  created_at: string;
  updated_at: string;
};

function toFillUp(row: FillUpRow): FillUp {
  return {
    id: row.id,
    vehicleId: row.vehicle_id,
    date: row.date,
    amountYen: row.amount_yen,
    isFull: row.is_full === 1,
    memo: row.memo,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export async function listFillUps(): Promise<FillUp[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<FillUpRow>(
    'SELECT * FROM fill_ups ORDER BY date DESC, created_at DESC',
  );
  return rows.map(toFillUp);
}

export async function insertFillUp(input: FillUpInput): Promise<FillUp> {
  const db = await getDb();
  const now = new Date().toISOString();
  const item: FillUp = {
    ...input,
    id: newId(),
    createdAt: now,
    updatedAt: now,
  };
  await db.runAsync(
    `INSERT INTO fill_ups (id, vehicle_id, date, amount_yen, is_full, memo, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      item.id,
      item.vehicleId,
      item.date,
      item.amountYen,
      item.isFull ? 1 : 0,
      item.memo,
      item.createdAt,
      item.updatedAt,
    ],
  );
  return item;
}

export async function updateFillUp(id: string, input: FillUpInput): Promise<void> {
  const db = await getDb();
  await db.runAsync(
    'UPDATE fill_ups SET vehicle_id = ?, date = ?, amount_yen = ?, is_full = ?, memo = ?, updated_at = ? WHERE id = ?',
    [
      input.vehicleId,
      input.date,
      input.amountYen,
      input.isFull ? 1 : 0,
      input.memo,
      new Date().toISOString(),
      id,
    ],
  );
}

export async function deleteFillUp(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('DELETE FROM fill_ups WHERE id = ?', [id]);
}

export async function getSetting(key: string): Promise<string | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<{ value: string }>(
    'SELECT value FROM settings WHERE key = ?',
    [key],
  );
  return row?.value ?? null;
}

export async function setSetting(key: string, value: string | null): Promise<void> {
  const db = await getDb();
  if (value === null) {
    await db.runAsync('DELETE FROM settings WHERE key = ?', [key]);
  } else {
    await db.runAsync(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
      [key, value],
    );
  }
}

type VehicleRow = { id: string; name: string; sort_order: number; created_at: string };

export async function listVehicles(): Promise<Vehicle[]> {
  const db = await getDb();
  const rows = await db.getAllAsync<VehicleRow>(
    'SELECT * FROM vehicles ORDER BY sort_order ASC, created_at ASC',
  );
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    sortOrder: r.sort_order,
    createdAt: r.created_at,
  }));
}

export async function insertVehicle(name: string, sortOrder: number): Promise<Vehicle> {
  const db = await getDb();
  const vehicle: Vehicle = { id: newId(), name, sortOrder, createdAt: new Date().toISOString() };
  await db.runAsync('INSERT INTO vehicles (id, name, sort_order, created_at) VALUES (?, ?, ?, ?)', [
    vehicle.id,
    vehicle.name,
    vehicle.sortOrder,
    vehicle.createdAt,
  ]);
  return vehicle;
}

export async function renameVehicle(id: string, name: string): Promise<void> {
  const db = await getDb();
  await db.runAsync('UPDATE vehicles SET name = ? WHERE id = ?', [name, id]);
}

/** 車と、その車の給油の記録をまとめて削除する */
export async function deleteVehicle(id: string): Promise<void> {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM fill_ups WHERE vehicle_id = ?', [id]);
    await db.runAsync('DELETE FROM vehicles WHERE id = ?', [id]);
  });
}
