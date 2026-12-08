import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, View } from 'react-native';

import { HeaderActions } from '@/components/HeaderActions';
import { PressableScale, PrimaryButton, Section, Separator } from '@/components/ui';
import { MANAGE_SUBSCRIPTIONS_URL, PRIVACY_POLICY_URL, TERMS_URL } from '@/constants/app';
import { usePremium } from '@/features/premium/usePremium';
import { premiumService, type PremiumOffering } from '@/services/premium';
import { useColors, type Colors } from '@/theme';
import { logger } from '@/utils/logger';

const FEATURES = [
  { title: '広告なし', detail: 'ホームと履歴に広告が出なくなります' },
  { title: '車を何台でも登録', detail: '車ごとにガソリン代を分けて見られます（無料版は1台）' },
] as const;

const PERIOD_LABEL: Record<NonNullable<PremiumOffering['period']>, string> = {
  monthly: '1か月',
  yearly: '1年',
  lifetime: '買い切り',
};
const PER_LABEL: Record<NonNullable<PremiumOffering['period']>, string> = {
  monthly: '月',
  yearly: '年',
  lifetime: '',
};

type OfferState =
  { kind: 'loading' } | { kind: 'ready'; offers: PremiumOffering[] } | { kind: 'error' };

/** 月額・年額の自動更新サブスクリプション。価格は RevenueCat のローカライズ済み文字列をそのまま出す */
export default function PaywallScreen() {
  const colors = useColors();
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const { isPremium } = usePremium();
  const [state, setState] = useState<OfferState>({ kind: 'loading' });
  const [selected, setSelected] = useState<string | null>(null);
  const [busy, setBusy] = useState<'purchase' | 'restore' | null>(null);

  const fetchOffers = useCallback(
    () =>
      premiumService
        .getOfferings()
        .then((all): OfferState => {
          const offers = all.filter((o) => o.period === 'monthly' || o.period === 'yearly');
          return offers.length > 0 ? { kind: 'ready', offers } : { kind: 'error' };
        })
        .catch((error): OfferState => {
          logger.error('failed to load offerings', error);
          return { kind: 'error' };
        }),
    [],
  );

  useEffect(() => {
    let alive = true;
    fetchOffers().then((next) => {
      if (!alive) return;
      setState(next);
      if (next.kind === 'ready') {
        setSelected((next.offers.find((o) => o.period === 'yearly') ?? next.offers[0]).packageId);
      }
    });
    return () => {
      alive = false;
    };
  }, [fetchOffers]);

  const retry = () => {
    setState({ kind: 'loading' });
    fetchOffers().then((next) => {
      setState(next);
      if (next.kind === 'ready') setSelected(next.offers[0].packageId);
    });
  };

  const offer = state.kind === 'ready' ? state.offers.find((o) => o.packageId === selected) : null;

  const purchase = async () => {
    if (!offer) return;
    setBusy('purchase');
    try {
      const result = await premiumService.purchase(offer.packageId);
      if (result.status === 'success' && result.isPremium) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        Alert.alert('ありがとうございます', 'プレミアムのすべての機能が使えるようになりました。', [
          { text: 'OK', onPress: () => router.back() },
        ]);
      } else if (result.status === 'pending') {
        Alert.alert(
          '承認待ちです',
          '購入の承認（ファミリー共有の「承認と購入のリクエスト」など）が済むと、自動でプレミアムになります。',
        );
      } else if (result.status === 'error') {
        Alert.alert('購入できませんでした', result.message);
      }
      // cancelled のときは何も出さない
    } finally {
      setBusy(null);
    }
  };

  const restore = async () => {
    setBusy('restore');
    try {
      const result = await premiumService.restore();
      Alert.alert(
        result.isPremium ? '購入を復元しました' : '復元できる購入はありませんでした',
        result.isPremium
          ? 'プレミアムの機能が使えます。'
          : '購入したときと同じ Apple ID でサインインしているかご確認ください。',
      );
    } catch (error) {
      logger.error('restore failed', error);
      Alert.alert(
        '復元できませんでした',
        'インターネットに接続できているか確認して、もう一度お試しください。',
      );
    } finally {
      setBusy(null);
    }
  };

  const openLink = (url: string) =>
    WebBrowser.openBrowserAsync(url).catch((error) => logger.error('open link failed', error));

  return (
    <>
      <HeaderActions left={[{ label: '閉じる', onPress: () => router.back() }]} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 24 }}>
        {reason && !isPremium ? (
          <View
            style={{
              padding: 16,
              borderRadius: 20,
              borderCurve: 'continuous',
              backgroundColor: colors.tintSoft,
            }}>
            <Text style={{ color: colors.label, fontSize: 15, lineHeight: 21 }}>{reason}</Text>
          </View>
        ) : null}

        <View style={{ alignItems: 'center', gap: 6, paddingTop: 8 }}>
          <Text
            style={{ color: colors.label, fontSize: 28, fontWeight: '700', letterSpacing: -0.5 }}>
            GasLog プレミアム
          </Text>
          <Text style={{ color: colors.secondaryLabel, fontSize: 15, textAlign: 'center' }}>
            車ごとの管理と、広告のない画面
          </Text>
        </View>

        <Section>
          {FEATURES.map((f, i) => (
            <View key={f.title}>
              {i > 0 ? <Separator /> : null}
              <View style={{ padding: 16, gap: 3 }}>
                <Text style={{ color: colors.label, fontSize: 17, fontWeight: '600' }}>
                  {f.title}
                </Text>
                <Text style={{ color: colors.secondaryLabel, fontSize: 15 }}>{f.detail}</Text>
              </View>
            </View>
          ))}
        </Section>

        {isPremium ? (
          <Section>
            <View style={{ padding: 20, alignItems: 'center', gap: 6 }}>
              <Text style={{ color: colors.label, fontSize: 17, fontWeight: '600' }}>
                プレミアムをご利用中です
              </Text>
              <PressableScale
                accessibilityRole="link"
                onPress={() => openLink(MANAGE_SUBSCRIPTIONS_URL)}>
                <Text style={{ color: colors.tint, fontSize: 15 }}>サブスクリプションを管理</Text>
              </PressableScale>
            </View>
          </Section>
        ) : state.kind === 'loading' ? (
          <ActivityIndicator style={{ paddingVertical: 24 }} />
        ) : state.kind === 'error' ? (
          <Section>
            <View style={{ padding: 20, alignItems: 'center', gap: 12 }}>
              <Text style={{ color: colors.secondaryLabel, fontSize: 15, textAlign: 'center' }}>
                ストアに接続できませんでした。通信環境を確認して、もう一度お試しください。
              </Text>
              <PressableScale accessibilityRole="button" onPress={retry}>
                <Text style={{ color: colors.tint, fontSize: 17 }}>再試行</Text>
              </PressableScale>
            </View>
          </Section>
        ) : (
          <View style={{ gap: 12 }}>
            {state.offers.map((o) => (
              <PlanCard
                key={o.packageId}
                colors={colors}
                offer={o}
                selected={o.packageId === selected}
                onPress={() => setSelected(o.packageId)}
              />
            ))}
            <View style={{ marginTop: 8 }}>
              <PrimaryButton
                title={busy === 'purchase' ? '処理中…' : 'サブスクリプションを開始'}
                disabled={!offer || busy !== null}
                onPress={purchase}
              />
            </View>
          </View>
        )}

        <PressableScale
          accessibilityRole="button"
          disabled={busy !== null}
          onPress={restore}
          style={{ alignSelf: 'center', padding: 8 }}>
          <Text style={{ color: colors.tint, fontSize: 15 }}>
            {busy === 'restore' ? '復元しています…' : '購入を復元'}
          </Text>
        </PressableScale>

        <View style={{ gap: 10, paddingHorizontal: 4 }}>
          <Text style={{ color: colors.secondaryLabel, fontSize: 12, lineHeight: 18 }}>
            {offer
              ? `${offer.title}：${PERIOD_LABEL[offer.period ?? 'monthly']}ごとに ${offer.priceString} の自動更新サブスクリプションです。`
              : 'GasLog プレミアムは、月額または年額の自動更新サブスクリプションです。'}
            お支払いは購入の確定時に Apple ID
            に請求されます。現在の期間が終わる24時間以上前に解約しない限り、同じ期間・同じ価格で自動的に更新され、更新時に請求されます。解約は
            iPhone の「設定」＞ 自分の名前 ＞「サブスクリプション」から行えます。
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 20 }}>
            <Text
              accessibilityRole="link"
              onPress={() => openLink(TERMS_URL)}
              style={{ color: colors.tint, fontSize: 12 }}>
              利用規約（EULA）
            </Text>
            <Text
              accessibilityRole="link"
              onPress={() => openLink(PRIVACY_POLICY_URL)}
              style={{ color: colors.tint, fontSize: 12 }}>
              プライバシーポリシー
            </Text>
          </View>
        </View>
      </ScrollView>
    </>
  );
}

function PlanCard({
  colors,
  offer,
  selected,
  onPress,
}: {
  colors: Colors;
  offer: PremiumOffering;
  selected: boolean;
  onPress: () => void;
}) {
  const period = offer.period ?? 'monthly';
  return (
    <PressableScale
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        padding: 16,
        borderRadius: 20,
        borderCurve: 'continuous',
        backgroundColor: colors.card,
        borderWidth: 2,
        borderColor: selected ? colors.tint : 'transparent',
      }}>
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={{ color: colors.label, fontSize: 17, fontWeight: '600' }}>
          {period === 'yearly' ? '年額プラン' : '月額プラン'}
        </Text>
        <Text style={{ color: colors.secondaryLabel, fontSize: 13 }}>
          {PERIOD_LABEL[period]}ごとに自動更新
        </Text>
      </View>
      {/* 請求額をいちばん目立つ価格表示にする（App Store の審査ガイドライン 3.1.2） */}
      <Text
        style={{
          color: colors.label,
          fontSize: 22,
          fontWeight: '700',
          fontVariant: ['tabular-nums'],
        }}>
        {offer.priceString}
        <Text style={{ fontSize: 15, fontWeight: '400', color: colors.secondaryLabel }}>
          ／{PER_LABEL[period]}
        </Text>
      </Text>
    </PressableScale>
  );
}
