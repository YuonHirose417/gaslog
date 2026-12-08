import { Link, router } from 'expo-router';
import { useMemo } from 'react';
import { ScrollView, Text, View } from 'react-native';

import { FillUpRow } from '@/components/FillUpRow';
import { HeaderActions } from '@/components/HeaderActions';
import { MonthlyBarChart } from '@/components/MonthlyBarChart';
import { VehicleChips } from '@/components/VehicleChips';
import { PressableScale, PrimaryButton, Section, Separator } from '@/components/ui';
import { formatMonth, formatYen, todayString } from '@/domain/format';
import { filterByVehicle, lastMonths, monthKey, monthlyTotals } from '@/domain/fuel';
import { InlineBanner } from '@/features/ads/InlineBanner';
import { useGasStore } from '@/features/store';
import { useColors, type Colors } from '@/theme';

export default function HomeScreen() {
  const colors = useColors();
  const allFillUps = useGasStore((s) => s.fillUps);
  const vehicles = useGasStore((s) => s.vehicles);
  const vehicleFilter = useGasStore((s) => s.vehicleFilter);
  const setVehicleFilter = useGasStore((s) => s.setVehicleFilter);
  const monthlyBudget = useGasStore((s) => s.monthlyBudget);

  const multiple = vehicles.length > 1;
  const fillUps = useMemo(
    () => filterByVehicle(allFillUps, vehicleFilter),
    [allFillUps, vehicleFilter],
  );
  // 予算はすべての車の合計に対するものなので、1台だけを見ているときは出さない
  const budget = vehicleFilter === 'all' ? monthlyBudget : null;
  const vehicleName = (id: string) =>
    multiple && vehicleFilter === 'all' ? vehicles.find((v) => v.id === id)?.name : undefined;

  const currentMonth = monthKey(todayString());
  const months = useMemo(
    () => monthlyTotals(fillUps, lastMonths(currentMonth, 6)),
    [fillUps, currentMonth],
  );
  const thisMonth = months[months.length - 1];
  const lastMonth = months[months.length - 2];

  return (
    <>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{ padding: 16, paddingBottom: 48, gap: 24 }}>
        {multiple ? (
          <VehicleChips
            vehicles={vehicles}
            value={vehicleFilter}
            onChange={(id) => void setVehicleFilter(id)}
            includeAll
          />
        ) : null}
        <MonthSummary
          colors={colors}
          showBudgetLink={vehicleFilter === 'all'}
          month={currentMonth}
          amount={thisMonth.amountYen}
          count={thisMonth.count}
          lastMonthAmount={lastMonth.amountYen}
          budget={budget}
        />

        {fillUps.length === 0 ? (
          <Section>
            <View style={{ padding: 20, gap: 16 }}>
              <View style={{ gap: 6 }}>
                <Text style={{ color: colors.label, fontSize: 20, fontWeight: '600' }}>
                  最初の給油を記録しましょう
                </Text>
                <Text style={{ color: colors.secondaryLabel, fontSize: 15, lineHeight: 21 }}>
                  日付と金額を入れるだけで、毎月いくら使っているかがわかります。
                </Text>
              </View>
              <PrimaryButton title="給油を記録" onPress={() => router.push('/add')} />
            </View>
          </Section>
        ) : (
          <>
            <Section title="月別のガソリン代">
              <View style={{ padding: 16 }}>
                <MonthlyBarChart data={months} budget={budget} />
              </View>
            </Section>

            <Section title="最近の給油">
              {fillUps.slice(0, 4).map((f, i) => (
                <View key={f.id}>
                  {i > 0 ? <Separator /> : null}
                  <FillUpRow item={f} vehicleName={vehicleName(f.vehicleId)} />
                </View>
              ))}
              <Separator />
              <Link href="/history" asChild>
                <PressableScale accessibilityRole="link" style={{ padding: 16 }}>
                  <Text style={{ color: colors.tint, fontSize: 17 }}>
                    すべての履歴（{fillUps.length}件）
                  </Text>
                </PressableScale>
              </Link>
            </Section>
            <InlineBanner />
          </>
        )}
      </ScrollView>
      <HeaderActions
        left={[
          {
            label: '設定',
            icon: 'gearshape',
            webIcon: 'settings-outline',
            onPress: () => router.push('/settings'),
          },
        ]}
        right={[
          {
            label: '給油を記録',
            icon: 'plus',
            webIcon: 'add-circle',
            prominent: true,
            onPress: () => router.push('/add'),
          },
        ]}
      />
    </>
  );
}

function MonthSummary({
  colors,
  month,
  amount,
  count,
  lastMonthAmount,
  budget,
  showBudgetLink,
}: {
  colors: Colors;
  showBudgetLink: boolean;
  month: string;
  amount: number;
  count: number;
  lastMonthAmount: number;
  budget: number | null;
}) {
  const diff = amount - lastMonthAmount;
  const remaining = budget !== null ? budget - amount : null;
  const ratio = budget ? Math.min(1, amount / budget) : 0;
  const warn = budget !== null && amount >= budget * 0.8;
  const barColor =
    remaining !== null && remaining < 0 ? colors.red : warn ? colors.red : colors.tint;

  return (
    <View style={{ gap: 14, paddingHorizontal: 4 }}>
      <View style={{ gap: 2 }}>
        <Text style={{ color: colors.secondaryLabel, fontSize: 15 }}>{formatMonth(month)}</Text>
        <Text
          selectable
          accessibilityLabel={`今月のガソリン代 ${formatYen(amount)}`}
          style={{
            color: colors.label,
            fontSize: 52,
            lineHeight: 58,
            fontWeight: '700',
            letterSpacing: -1.5,
            fontVariant: ['tabular-nums'],
          }}>
          {formatYen(amount)}
        </Text>
        <Text style={{ color: colors.secondaryLabel, fontSize: 15, fontVariant: ['tabular-nums'] }}>
          {count}回給油
          {lastMonthAmount > 0 ? (
            <Text style={{ color: diff > 0 ? colors.red : colors.green }}>
              {`　先月より ${diff > 0 ? '+' : diff < 0 ? '−' : '±'}${formatYen(Math.abs(diff))}`}
            </Text>
          ) : null}
        </Text>
      </View>

      {budget !== null ? (
        <View style={{ gap: 8 }}>
          <View
            style={{
              height: 8,
              borderRadius: 4,
              backgroundColor: colors.fill,
              overflow: 'hidden',
            }}>
            <View
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: `${ratio * 100}%`,
                borderRadius: 4,
                backgroundColor: barColor,
              }}
            />
          </View>
          <Text
            style={{
              color: warn ? colors.red : colors.secondaryLabel,
              fontSize: 15,
              fontVariant: ['tabular-nums'],
            }}>
            {remaining! >= 0
              ? `予算 ${formatYen(budget)}・残り ${formatYen(remaining!)}`
              : `予算 ${formatYen(budget)} を ${formatYen(-remaining!)} 超えています`}
            {remaining! >= 0 && warn ? '（8割を超えました）' : ''}
          </Text>
        </View>
      ) : showBudgetLink ? (
        <Link href="/settings" asChild>
          <PressableScale accessibilityRole="link" style={{ alignSelf: 'flex-start' }}>
            <Text style={{ color: colors.tint, fontSize: 15 }}>月の予算を設定する</Text>
          </PressableScale>
        </Link>
      ) : null}
    </View>
  );
}
