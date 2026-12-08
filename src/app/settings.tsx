import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { HeaderActions } from '@/components/HeaderActions';
import { InputRow, PressableScale, Section, Separator } from '@/components/ui';
import * as WebBrowser from 'expo-web-browser';

import { APP_VERSION, LEGAL_BASE_URL, PRIVACY_POLICY_URL, TERMS_URL } from '@/constants/app';
import { formatYen } from '@/domain/format';
import { parseNumber } from '@/domain/fuel';
import { openPaywall } from '@/features/premium/gate';
import { reachedVehicleLimit, VEHICLE_LIMIT_REASON } from '@/features/premium/limits';
import { usePremium } from '@/features/premium/usePremium';
import { useGasStore } from '@/features/store';
import { showAdPrivacyOptions, useAdsStore } from '@/services/ads';
import { useColors } from '@/theme';
import { logger } from '@/utils/logger';

export default function SettingsScreen() {
  const colors = useColors();
  const budget = useGasStore((s) => s.monthlyBudget);
  const setMonthlyBudget = useGasStore((s) => s.setMonthlyBudget);
  const vehicles = useGasStore((s) => s.vehicles);
  const fillUps = useGasStore((s) => s.fillUps);
  const { isPremium } = usePremium();
  const privacyOptionsRequired = useAdsStore((s) => s.privacyOptionsRequired);
  const [text, setText] = useState(budget === null ? '' : String(budget));
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const value = parseNumber(text);
  const next = value === null || value <= 0 ? null : Math.round(value);
  const changed = next !== budget;

  async function save() {
    await setMonthlyBudget(next);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setSavedMessage(
      next === null ? '予算を解除しました。' : `月の予算を ${formatYen(next)} にしました。`,
    );
  }

  function addVehicle() {
    if (reachedVehicleLimit(vehicles.length, isPremium)) openPaywall(VEHICLE_LIMIT_REASON);
    else router.push('/vehicle');
  }

  return (
    <>
      <HeaderActions
        right={[{ label: '保存', prominent: true, disabled: !changed, onPress: save }]}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 28 }}>
        <Section
          title="予算"
          footer={
            savedMessage && !changed
              ? savedMessage
              : 'すべての車の合計に対する予算です。ホーム画面に残りの金額を表示し、8割を超えると赤で知らせます。空にすると予算なしになります。'
          }>
          <InputRow
            label="月の予算"
            unit="円"
            value={text}
            onChangeText={(t) => {
              setText(t);
              setSavedMessage(null);
            }}
            keyboardType="number-pad"
            placeholder="15000"
            returnKeyType="done"
            onSubmitEditing={() => changed && save()}
          />
        </Section>

        <Section title="車" footer={isPremium ? undefined : '無料版で登録できる車は1台です。'}>
          {vehicles.map((v, i) => {
            const count = fillUps.filter((f) => f.vehicleId === v.id).length;
            return (
              <View key={v.id}>
                {i > 0 ? <Separator /> : null}
                <Row
                  label={v.name}
                  detail={`${count}件`}
                  onPress={() => router.push({ pathname: '/vehicle', params: { id: v.id } })}
                />
              </View>
            );
          })}
          <Separator />
          <PressableScale accessibilityRole="button" onPress={addVehicle} style={{ padding: 16 }}>
            <Text style={{ color: colors.tint, fontSize: 17 }}>車を追加</Text>
          </PressableScale>
        </Section>

        <Section title="プレミアム">
          <Row
            label={isPremium ? 'プレミアムをご利用中' : 'GasLog プレミアム'}
            detail={isPremium ? '' : '広告なし・車の複数登録'}
            onPress={() => openPaywall()}
          />
          {privacyOptionsRequired && !isPremium ? (
            <>
              <Separator />
              <Row label="広告のプライバシー設定" onPress={() => void showAdPrivacyOptions()} />
            </>
          ) : null}
        </Section>

        <Section title="このアプリについて">
          <Row label="サポート・お問い合わせ" onPress={() => openLink(LEGAL_BASE_URL + '/')} />
          <Separator />
          <Row label="プライバシーポリシー" onPress={() => openLink(PRIVACY_POLICY_URL)} />
          <Separator />
          <Row label="利用規約（EULA）" onPress={() => openLink(TERMS_URL)} />
        </Section>

        <Text style={{ color: colors.secondaryLabel, fontSize: 13, textAlign: 'center' }}>
          バージョン {APP_VERSION}
        </Text>
      </ScrollView>
    </>
  );
}

function openLink(url: string) {
  WebBrowser.openBrowserAsync(url).catch((error) => logger.error('open link failed', error));
}

function Row({ label, detail, onPress }: { label: string; detail?: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <PressableScale
      accessibilityRole="button"
      onPress={onPress}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16 }}>
      <Text numberOfLines={1} style={{ flex: 1, color: colors.label, fontSize: 17 }}>
        {label}
      </Text>
      {detail ? <Text style={{ color: colors.secondaryLabel, fontSize: 15 }}>{detail}</Text> : null}
      <Text style={{ color: colors.tertiaryLabel, fontSize: 17 }}>›</Text>
    </PressableScale>
  );
}
