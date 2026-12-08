import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, Text, TextInput } from 'react-native';

import { HeaderActions } from '@/components/HeaderActions';
import { PressableScale, Section } from '@/components/ui';
import { normalizeVehicleName } from '@/domain/fuel';
import { useGasStore } from '@/features/store';
import { useColors } from '@/theme';
import { logger } from '@/utils/logger';

/** 車の追加・名前の変更・削除 */
export default function VehicleScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const vehicles = useGasStore((s) => s.vehicles);
  const fillUps = useGasStore((s) => s.fillUps);
  const addVehicle = useGasStore((s) => s.addVehicle);
  const renameVehicle = useGasStore((s) => s.renameVehicle);
  const removeVehicle = useGasStore((s) => s.removeVehicle);

  const editing = id ? vehicles.find((v) => v.id === id) : undefined;
  const [name, setName] = useState(editing?.name ?? '');
  const [saving, setSaving] = useState(false);
  const normalized = normalizeVehicleName(name);
  const recordCount = editing ? fillUps.filter((f) => f.vehicleId === editing.id).length : 0;

  async function save() {
    if (!normalized || saving) return;
    setSaving(true);
    try {
      if (editing) await renameVehicle(editing.id, normalized);
      else await addVehicle(normalized);
      router.back();
    } catch (error) {
      logger.error('failed to save vehicle', error);
      Alert.alert('保存できませんでした', 'もう一度お試しください。');
      setSaving(false);
    }
  }

  function confirmDelete() {
    if (!editing) return;
    Alert.alert(
      `「${editing.name}」を削除しますか？`,
      recordCount > 0
        ? `この車の給油の記録 ${recordCount} 件もいっしょに削除されます。元に戻せません。`
        : '元に戻せません。',
      [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: async () => {
            await removeVehicle(editing.id);
            router.back();
          },
        },
      ],
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: editing ? '車を編集' : '車を追加' }} />
      <HeaderActions
        left={[{ label: 'キャンセル', onPress: () => router.back() }]}
        right={[{ label: '保存', prominent: true, disabled: !normalized || saving, onPress: save }]}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ padding: 16, gap: 28 }}>
        <Section title="名前" footer="例：自分の車、家族の車、軽トラ（20文字まで）">
          <TextInput
            value={name}
            onChangeText={setName}
            onSubmitEditing={save}
            autoFocus
            maxLength={20}
            returnKeyType="done"
            accessibilityLabel="車の名前"
            placeholder="車の名前"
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
        {editing && vehicles.length > 1 ? (
          <Section>
            <PressableScale
              accessibilityRole="button"
              onPress={confirmDelete}
              style={{ padding: 16, alignItems: 'center' }}>
              <Text style={{ color: colors.red, fontSize: 17 }}>この車を削除</Text>
            </PressableScale>
          </Section>
        ) : null}
      </ScrollView>
    </>
  );
}
