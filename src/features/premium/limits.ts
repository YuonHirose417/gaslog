/** 無料版の上限値。変更はここだけで行う */
export const FREE_LIMITS = {
  /** 登録できる車の数 */
  vehicles: 1,
} as const;

/** 車を追加するとき、無料版の上限に達しているか */
export function reachedVehicleLimit(vehicleCount: number, isPremium: boolean): boolean {
  return !isPremium && vehicleCount >= FREE_LIMITS.vehicles;
}

export const VEHICLE_LIMIT_REASON =
  '無料版で登録できる車は1台までです。プレミアムなら何台でも登録して、車ごとにガソリン代を分けられます。';
