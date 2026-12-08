/** 1回の給油の記録 */
export type FillUp = {
  id: string;
  /** どの車の給油か */
  vehicleId: string;
  /** 給油した日（YYYY-MM-DD） */
  date: string;
  /** 支払った金額（円・整数） */
  amountYen: number;
  /** 満タンにしたか */
  isFull: boolean;
  memo: string | null;
  createdAt: string;
  updatedAt: string;
};

export type FillUpInput = Omit<FillUp, 'id' | 'createdAt' | 'updatedAt'>;

/** 車 */
export type Vehicle = {
  id: string;
  name: string;
  sortOrder: number;
  createdAt: string;
};

/** ホーム・履歴で表示する車（'all' はすべての車の合計） */
export type VehicleFilter = 'all' | string;

/** 月ごとの集計 */
export type MonthlyTotal = {
  /** YYYY-MM */
  month: string;
  amountYen: number;
  count: number;
};
