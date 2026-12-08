import * as SQLite from 'expo-sqlite';

import { migrate } from './migrations';

export const DATABASE_NAME = 'gaslog.db';

let instance: Promise<SQLite.SQLiteDatabase> | null = null;

/** DB を開いてマイグレーションを適用する（アプリ内で1つだけ） */
export function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!instance) {
    instance = (async () => {
      try {
        const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
        await db.execAsync('PRAGMA journal_mode = WAL;');
        await migrate(db);
        return db;
      } catch (error) {
        instance = null; // 再試行できるようにする
        throw error;
      }
    })();
  }
  return instance;
}
