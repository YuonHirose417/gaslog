import { useMemo } from 'react';
import { SectionList, Text, View } from 'react-native';

import { FillUpRow } from '@/components/FillUpRow';
import { Separator } from '@/components/ui';
import { VehicleChips } from '@/components/VehicleChips';
import { InlineBanner } from '@/features/ads/InlineBanner';
import { formatMonth, formatYen } from '@/domain/format';
import { filterByVehicle, monthKey } from '@/domain/fuel';
import type { FillUp } from '@/domain/types';
import { useGasStore } from '@/features/store';
import { useColors } from '@/theme';

type MonthSection = { month: string; total: number; data: FillUp[] };

export default function HistoryScreen() {
  const colors = useColors();
  const allFillUps = useGasStore((s) => s.fillUps);
  const vehicles = useGasStore((s) => s.vehicles);
  const vehicleFilter = useGasStore((s) => s.vehicleFilter);
  const setVehicleFilter = useGasStore((s) => s.setVehicleFilter);
  const multiple = vehicles.length > 1;
  const fillUps = useMemo(
    () => filterByVehicle(allFillUps, vehicleFilter),
    [allFillUps, vehicleFilter],
  );

  const sections = useMemo(() => {
    const map = new Map<string, MonthSection>();
    for (const f of fillUps) {
      const key = monthKey(f.date);
      const section = map.get(key) ?? { month: key, total: 0, data: [] };
      section.total += f.amountYen;
      section.data.push(f);
      map.set(key, section);
    }
    return [...map.values()];
  }, [fillUps]);

  return (
    <SectionList
      sections={sections}
      keyExtractor={(item) => item.id}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 48 }}
      stickySectionHeadersEnabled={false}
      ListHeaderComponent={
        multiple ? (
          <View style={{ paddingTop: 8 }}>
            <VehicleChips
              vehicles={vehicles}
              value={vehicleFilter}
              onChange={(id) => void setVehicleFilter(id)}
              includeAll
            />
          </View>
        ) : undefined
      }
      ListFooterComponent={
        fillUps.length > 0 ? (
          <View style={{ paddingTop: 24 }}>
            <InlineBanner />
          </View>
        ) : undefined
      }
      ListEmptyComponent={
        <Text
          style={{
            color: colors.secondaryLabel,
            fontSize: 17,
            textAlign: 'center',
            marginTop: 64,
          }}>
          まだ記録がありません
        </Text>
      }
      renderSectionHeader={({ section }) => (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
            paddingTop: 24,
            paddingBottom: 8,
          }}>
          <Text style={{ color: colors.label, fontSize: 20, fontWeight: '600' }}>
            {formatMonth(section.month)}
          </Text>
          <Text
            selectable
            style={{ color: colors.secondaryLabel, fontSize: 15, fontVariant: ['tabular-nums'] }}>
            {section.data.length}回・{formatYen(section.total)}
          </Text>
        </View>
      )}
      renderItem={({ item, index, section }) => {
        const first = index === 0;
        const last = index === section.data.length - 1;
        return (
          <View
            style={{
              backgroundColor: colors.card,
              borderTopLeftRadius: first ? 26 : 0,
              borderTopRightRadius: first ? 26 : 0,
              borderBottomLeftRadius: last ? 26 : 0,
              borderBottomRightRadius: last ? 26 : 0,
              borderCurve: 'continuous',
              overflow: 'hidden',
            }}>
            {first ? null : <Separator />}
            <FillUpRow
              item={item}
              vehicleName={
                multiple && vehicleFilter === 'all'
                  ? vehicles.find((v) => v.id === item.vehicleId)?.name
                  : undefined
              }
            />
          </View>
        );
      }}
    />
  );
}
