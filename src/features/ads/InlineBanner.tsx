import { useState } from 'react';
import { Text, View } from 'react-native';

import { usePremium } from '@/features/premium/usePremium';
import { AD_REQUEST_OPTIONS, adsModule, bannerUnitId, useAdsStore } from '@/services/ads';
import { useColors } from '@/theme';

/**
 * 無料版だけに出すインラインの広告バナー（一覧の末尾）。
 * プレミアム・広告が使えない環境・読み込み失敗（在庫なし等）のときは何も表示しない（空の枠を残さない）。
 */
export function InlineBanner() {
  const colors = useColors();
  const { isPremium } = usePremium();
  const canRequestAds = useAdsStore((s) => s.canRequestAds);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (isPremium || !canRequestAds || failed || !adsModule || !bannerUnitId) return null;
  const { BannerAd, BannerAdSize } = adsModule;

  return (
    // バナーは読み込みが終わるまで高さ 0 なので、読み込み中に空の枠は見えない
    <View
      style={{
        overflow: 'hidden',
        alignItems: 'center',
        gap: 4,
        paddingVertical: loaded ? 8 : 0,
        borderRadius: 26,
        borderCurve: 'continuous',
        backgroundColor: loaded ? colors.card : 'transparent',
      }}>
      {loaded ? (
        <Text
          style={{
            alignSelf: 'flex-start',
            paddingHorizontal: 16,
            fontSize: 11,
            color: colors.tertiaryLabel,
          }}>
          広告
        </Text>
      ) : null}
      <BannerAd
        unitId={bannerUnitId}
        size={BannerAdSize.INLINE_ADAPTIVE_BANNER}
        maxHeight={120}
        requestOptions={AD_REQUEST_OPTIONS}
        onAdLoaded={() => setLoaded(true)}
        onAdFailedToLoad={() => setFailed(true)}
      />
    </View>
  );
}
