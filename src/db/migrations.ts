import type { SQLiteDatabase } from 'expo-sqlite';

type Migration = { version: number; sql: string };

const migrations: readonly Migration[] = [
  {
    version: 1,
    sql: `
CREATE TABLE fill_ups (
  id               TEXT PRIMARY KEY,
  date             TEXT NOT NULL,
  amount_yen       INTEGER NOT NULL CHECK (amount_yen > 0),
  liters           REAL NOT NULL CHECK (liters > 0),
  price_per_liter  REAL NOT NULL CHECK (price_per_liter > 0),
  odometer_km      REAL,
  is_full          INTEGER NOT NULL DEFAULT 1,
  memo             TEXT,
  created_at       TEXT NOT NULL,
  updated_at       TEXT NOT NULL
);
CREATE INDEX idx_fill_ups_date ON fill_ups(date);

CREATE TABLE settings (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
`,
  },
  {
    // 入力を「日付・金額・満タンかどうか」だけにした（給油量・単価・走行距離をやめた）
    version: 2,
    sql: `
CREATE TABLE fill_ups_v2 (
  id          TEXT PRIMARY KEY,
  date        TEXT NOT NULL,
  amount_yen  INTEGER NOT NULL CHECK (amount_yen > 0),
  is_full     INTEGER NOT NULL DEFAULT 1,
  memo        TEXT,
  created_at  TEXT NOT NULL,
  updated_at  TEXT NOT NULL
);
INSERT INTO fill_ups_v2 (id, date, amount_yen, is_full, memo, created_at, updated_at)
  SELECT id, date, amount_yen, is_full, memo, created_at, updated_at FROM fill_ups;
DROP TABLE fill_ups;
ALTER TABLE fill_ups_v2 RENAME TO fill_ups;
CREATE INDEX idx_fill_ups_date ON fill_ups(date);
`,
  },
  {
    // 車ごとに分けられるようにした。これまでの記録は最初の車（マイカー）のものにする
    version: 3,
    sql: `
CREATE TABLE vehicles (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL
);
INSERT INTO vehicles (id, name, sort_order, created_at)
  VALUES ('default', 'マイカー', 0, strftime('%Y-%m-%dT%H:%M:%fZ', 'now'));
ALTER TABLE fill_ups ADD COLUMN vehicle_id TEXT NOT NULL DEFAULT 'default';
CREATE INDEX idx_fill_ups_vehicle ON fill_ups(vehicle_id, date);
`,
  },
];

/** PRAGMA user_version を見て未適用のマイグレーションを順に適用する */
export async function migrate(db: SQLiteDatabase): Promise<void> {
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let current = row?.user_version ?? 0;
  for (const m of migrations) {
    if (m.version <= current) continue;
    await db.withTransactionAsync(async () => {
      await db.execAsync(m.sql);
      await db.execAsync(`PRAGMA user_version = ${m.version}`);
    });
    current = m.version;
  }
}
