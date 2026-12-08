import { Text, View } from 'react-native';

import { formatMonth, formatYen } from '@/domain/format';
import type { MonthlyTotal } from '@/domain/types';
import { useColors } from '@/theme';

const CHART_HEIGHT = 132;

/** 月別のガソリン代の棒グラフ（一番右が今月、破線が月の予算） */
export function MonthlyBarChart({
  data,
  budget,
}: {
  data: readonly MonthlyTotal[];
  budget: number | null;
}) {
  const colors = useColors();
  const max = Math.max(1, budget ?? 0, ...data.map((d) => d.amountYen)) * 1.08;
  const average =
    data.slice(0, -1).reduce((s, d) => s + d.amountYen, 0) / Math.max(1, data.length - 1);

  return (
    <View style={{ gap: 8 }}>
      <View style={{ height: CHART_HEIGHT, flexDirection: 'row', alignItems: 'flex-end', gap: 10 }}>
        {budget ? (
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: (budget / max) * CHART_HEIGHT,
              borderTopWidth: 1,
              borderStyle: 'dashed',
              borderColor: colors.tertiaryLabel,
            }}
          />
        ) : null}
        {data.map((d, i) => {
          const isCurrent = i === data.length - 1;
          const over = budget !== null && d.amountYen > budget;
          return (
            <View
              key={d.month}
              accessible
              accessibilityLabel={`${formatMonth(d.month)} ${formatYen(d.amountYen)}`}
              style={{
                flex: 1,
                height: Math.max(3, (d.amountYen / max) * CHART_HEIGHT),
                borderRadius: 6,
                borderCurve: 'continuous',
                backgroundColor:
                  d.amountYen === 0
                    ? colors.fill
                    : over
                      ? colors.red
                      : isCurrent
                        ? colors.tint
                        : colors.tintSoft,
              }}
            />
          );
        })}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {data.map((d, i) => {
          const isCurrent = i === data.length - 1;
          return (
            <Text
              key={d.month}
              style={{
                flex: 1,
                textAlign: 'center',
                fontSize: 12,
                color: isCurrent ? colors.label : colors.secondaryLabel,
                fontWeight: isCurrent ? '600' : '400',
              }}>
              {Number(d.month.slice(5))}月
            </Text>
          );
        })}
      </View>
      {average > 0 ? (
        <Text style={{ color: colors.secondaryLabel, fontSize: 13, fontVariant: ['tabular-nums'] }}>
          過去{data.length - 1}か月の平均 {formatYen(average)}
          {budget ? `・破線は予算 ${formatYen(budget)}` : ''}
        </Text>
      ) : null}
    </View>
  );
}
