import type {
  PremiumOffering,
  PremiumService,
  PremiumStatus,
  PurchaseResult,
} from './PremiumService';

const DEV_PACKAGES: PremiumOffering[] = [
  {
    packageId: '$rc_monthly',
    title: 'プレミアム（月額・テスト）',
    priceString: '¥—（テスト）',
    period: 'monthly',
  },
  {
    packageId: '$rc_annual',
    title: 'プレミアム（年額・テスト）',
    priceString: '¥—（テスト）',
    period: 'yearly',
  },
];

/**
 * RevenueCat を使えない環境（Expo Go・API キー未設定・Web）での実装。
 * 開発中（__DEV__）は購入の流れを試せるよう、テスト用の月額・年額の商品を返し、購入するとプレミアムになる。
 * 本番ビルドで使われた場合は商品を返さず、ペイウォールは「ストアに接続できません」を表示する。
 */
export class MockPremiumService implements PremiumService {
  readonly kind = 'mock' as const;
  private isPremium = false;
  private listeners = new Set<(isPremium: boolean) => void>();

  async initialize(): Promise<void> {}

  async getStatus(): Promise<PremiumStatus> {
    return { isPremium: this.isPremium };
  }

  async getOfferings(): Promise<PremiumOffering[]> {
    if (!__DEV__) return [];
    return DEV_PACKAGES;
  }

  async purchase(packageId: string): Promise<PurchaseResult> {
    if (!__DEV__ || !DEV_PACKAGES.some((p) => p.packageId === packageId)) {
      return { status: 'error', message: 'ストアに接続できませんでした。' };
    }
    this.setPremiumForDev(true);
    return { status: 'success', isPremium: true };
  }

  async restore(): Promise<{ isPremium: boolean }> {
    return { isPremium: this.isPremium };
  }

  onStatusChange(cb: (isPremium: boolean) => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  /** 開発用の切り替え。状態はメモリだけに持ち、保存しない。本番ビルドでは何もしない */
  setPremiumForDev(value: boolean): void {
    if (!__DEV__) return;
    this.isPremium = value;
    this.listeners.forEach((cb) => cb(value));
  }
}
