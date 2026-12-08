import Ionicons from '@expo/vector-icons/Ionicons';
import { DateTimePicker } from '@expo/ui/community/datetime-picker';
import * as Haptics from 'expo-haptics';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';

import { HeaderActions } from '@/components/HeaderActions';
import { PressableScale, Section, Separator } from '@/components/ui';
import { VehicleChips } from '@/components/VehicleChips';
import { formatDate, shiftDate, toDateString, todayString } from '@/domain/format';
import { parseAmount } from '@/domain/fuel';
import { useGasStore } from '@/features/store';
import { useColors, type Colors } from '@/theme';
import { logger } from '@/utils/logger';

export default function AddScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const fillUps = useGasStore((s) => s.fillUps);
  const add = useGasStore((s) => s.add);
  const update = useGasStore((s) => s.update);
  const remove = useGasStore((s) => s.remove);

  const vehicles = useGasStore((s) => s.vehicles);
  const vehicleFilter = useGasStore((s) => s.vehicleFilter);

  const editing = id ? fillUps.find((f) => f.id === id) : undefined;

  const [vehicleId, setVehicleId] = useState(
    editing?.vehicleId ?? (vehicleFilter !== 'all' ? vehicleFilter : vehicles[0]?.id) ?? 'default',
  );
  const [date, setDate] = useState(editing?.date ?? todayString());
  const [amount, setAmount] = useState(editing ? String(editing.amountYen) : '');
  const [isFull, setIsFull] = useState(editing?.isFull ?? true);
  const [memo, setMemo] = useState(editing?.memo ?? '');
  const [saving, setSaving] = useState(false);

  const amountYen = parseAmount(amount);

  async function save() {
    if (amountYen === null || saving) return;
    setSaving(true);
    const input = {
      vehicleId,
      date,
      amountYen,
      isFull,
      memo: memo.trim() === '' ? null : memo.trim(),
    };
    try {
      if (editing) await update(editing.id, input);
      else await add(input);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      router.back();
    } catch (error) {
      logger.error('failed to save', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
      Alert.alert(
        '保存できませんでした',
        '入力した内容はそのまま残っています。もう一度お試しください。',
      );
      setSaving(false);
    }
  }

  function confirmDelete() {
    if (!editing) return;
    Alert.alert('この記録を削除しますか？', '削除すると元に戻せません。', [
      { text: 'キャンセル', style: 'cancel' },
      {
        text: '削除',
        style: 'destructive',
        onPress: async () => {
          await remove(editing.id);
          router.back();
        },
      },
    ]);
  }

  return (
    <>
      <Stack.Screen options={{ title: editing ? '給油を編集' : '給油を記録' }} />
      <HeaderActions
        left={[{ label: 'キャンセル', onPress: () => router.back() }]}
        right={[
          {
            label: '保存',
            prominent: true,
            disabled: amountYen === null || saving,
            onPress: save,
          },
        ]}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
        contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 28 }}>
        <AmountHero
          colors={colors}
          value={amount}
          onChange={setAmount}
          onSubmit={save}
          autoFocus={!editing}
        />

        {vehicles.length > 1 ? (
          <Section title="車" style={{ backgroundColor: 'transparent' }}>
            <VehicleChips vehicles={vehicles} value={vehicleId} onChange={setVehicleId} />
          </Section>
        ) : null}

        <Section>
          <DateRow colors={colors} date={date} onChange={setDate} />
          <Separator />
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              minHeight: 52,
              paddingHorizontal: 16,
            }}>
            <Text style={{ flex: 1, color: colors.label, fontSize: 17 }}>満タンにした</Text>
            <Switch value={isFull} onValueChange={setIsFull} />
          </View>
        </Section>

        <Section>
          <TextInput
            value={memo}
            onChangeText={setMemo}
            placeholder="メモ（任意）"
            placeholderTextColor={colors.tertiaryLabel as string}
            selectionColor={colors.tint}
            style={{
              color: colors.label,
              fontSize: 17,
              paddingHorizontal: 16,
              paddingVertical: 15,
            }}
          />
        </Section>

        {editing ? (
          <Section>
            <PressableScale
              accessibilityRole="button"
              onPress={confirmDelete}
              style={{ padding: 16, alignItems: 'center' }}>
              <Text style={{ color: colors.red, fontSize: 17 }}>この記録を削除</Text>
            </PressableScale>
          </Section>
        ) : null}
      </ScrollView>
    </>
  );
}

/** 金額を大きく入力する欄（画面でいちばん大事な数字） */
function AmountHero({
  colors,
  value,
  onChange,
  onSubmit,
  autoFocus,
}: {
  colors: Colors;
  value: string;
  onChange: (v: string) => void;
  onSubmit: () => void;
  autoFocus: boolean;
}) {
  // 入力欄の幅を数字の桁数に合わせ、「¥」と数字がくっついて中央に並ぶようにする
  const shown = value || '0';
  const width = Math.min(300, Math.max(1, shown.length) * 31 + 12);
  return (
    <View style={{ alignItems: 'center', gap: 4, paddingTop: 8 }}>
      <Text style={{ color: colors.secondaryLabel, fontSize: 15 }}>金額</Text>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
        <Text style={{ color: colors.secondaryLabel, fontSize: 34, fontWeight: '600' }}>¥</Text>
        <TextInput
          value={value}
          onChangeText={onChange}
          onSubmitEditing={onSubmit}
          keyboardType="number-pad"
          returnKeyType="done"
          autoFocus={autoFocus}
          accessibilityLabel="金額（円）"
          placeholder="0"
          placeholderTextColor={colors.tertiaryLabel as string}
          selectionColor={colors.tint}
          style={{
            width,
            color: colors.label,
            fontSize: 52,
            fontWeight: '700',
            letterSpacing: -1.5,
            fontVariant: ['tabular-nums'],
            textAlign: 'left',
            paddingVertical: 0,
          }}
        />
      </View>
    </View>
  );
}

/** 給油した日。iOS はネイティブの日付ピッカー、Web は前後の日に移るボタン */
function DateRow({
  colors,
  date,
  onChange,
}: {
  colors: Colors;
  date: string;
  onChange: (d: string) => void;
}) {
  const today = todayString();
  const [y, m, d] = date.split('-').map(Number);

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        minHeight: 52,
        paddingHorizontal: 16,
        gap: 12,
      }}>
      <Text style={{ flex: 1, color: colors.label, fontSize: 17 }}>給油した日</Text>
      {process.env.EXPO_OS === 'ios' ? (
        <DateTimePicker
          value={new Date(y, m - 1, d)}
          mode="date"
          display="compact"
          maximumDate={new Date()}
          accentColor={colors.tintHex}
          onValueChange={(_, next) => onChange(toDateString(next))}
        />
      ) : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <Pressable
            accessibilityLabel="前の日"
            hitSlop={10}
            onPress={() => onChange(shiftDate(date, -1))}>
            <Ionicons name="chevron-back" size={20} color={colors.tintHex} />
          </Pressable>
          <Text style={{ color: colors.label, fontSize: 17, fontVariant: ['tabular-nums'] }}>
            {formatDate(date)}
          </Text>
          <Pressable
            accessibilityLabel="次の日"
            hitSlop={10}
            disabled={date >= today}
            onPress={() => onChange(shiftDate(date, 1))}
            style={{ opacity: date >= today ? 0.3 : 1 }}>
            <Ionicons name="chevron-forward" size={20} color={colors.tintHex} />
          </Pressable>
        </View>
      )}
    </View>
  );
}
