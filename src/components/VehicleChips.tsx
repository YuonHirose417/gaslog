import * as Haptics from 'expo-haptics';
import { ScrollView, Text } from 'react-native';

import { PressableScale } from '@/components/ui';
import type { Vehicle } from '@/domain/types';
import { useColors } from '@/theme';

/** 車を選ぶチップの列。includeAll で先頭に「すべて」を出す */
export function VehicleChips({
  vehicles,
  value,
  onChange,
  includeAll,
}: {
  vehicles: readonly Vehicle[];
  value: string;
  onChange: (id: string) => void;
  includeAll?: boolean;
}) {
  const colors = useColors();
  const items = [...(includeAll ? [{ id: 'all', name: 'すべて' }] : []), ...vehicles];

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={{ gap: 8, paddingHorizontal: 4 }}>
      {items.map((v) => {
        const selected = v.id === value;
        return (
          <PressableScale
            key={v.id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => {
              if (selected) return;
              Haptics.selectionAsync().catch(() => {});
              onChange(v.id);
            }}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 8,
              borderRadius: 100,
              backgroundColor: selected ? colors.tint : colors.card,
            }}>
            <Text
              numberOfLines={1}
              style={{
                color: selected ? '#FFFFFF' : colors.label,
                fontSize: 15,
                fontWeight: selected ? '600' : '400',
              }}>
              {v.name}
            </Text>
          </PressableScale>
        );
      })}
    </ScrollView>
  );
}
