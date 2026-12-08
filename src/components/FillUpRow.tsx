import { Link, router } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';

import { formatDate, formatYen } from '@/domain/format';
import type { FillUp } from '@/domain/types';
import { useGasStore } from '@/features/store';
import { useColors } from '@/theme';

function confirmDelete(item: FillUp, remove: (id: string) => Promise<void>) {
  Alert.alert(`${formatDate(item.date)}の記録を削除しますか？`, '削除すると元に戻せません。', [
    { text: 'キャンセル', style: 'cancel' },
    { text: '削除', style: 'destructive', onPress: () => remove(item.id) },
  ]);
}

/** 給油1件の行。タップで編集、長押しで編集・削除のメニュー（iOS） */
export function FillUpRow({ item, vehicleName }: { item: FillUp; vehicleName?: string }) {
  const colors = useColors();
  const remove = useGasStore((s) => s.remove);
  const href = { pathname: '/add', params: { id: item.id } } as const;
  const [pressed, setPressed] = useState(false);

  return (
    <Link href={href} asChild>
      <Link.Trigger>
        <Pressable onPressIn={() => setPressed(true)} onPressOut={() => setPressed(false)}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              paddingHorizontal: 16,
              paddingVertical: 12,
              minHeight: 60,
              backgroundColor: pressed ? colors.fill : 'transparent',
            }}>
            <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
              <Text style={{ color: colors.label, fontSize: 17 }}>{formatDate(item.date)}</Text>
              <Text
                numberOfLines={1}
                style={{
                  color: colors.secondaryLabel,
                  fontSize: 13,
                  fontVariant: ['tabular-nums'],
                }}>
                {[vehicleName, item.isFull ? '満タン' : '継ぎ足し', item.memo]
                  .filter(Boolean)
                  .join('・')}
              </Text>
            </View>
            <Text
              selectable
              style={{
                color: colors.label,
                fontSize: 17,
                fontWeight: '600',
                fontVariant: ['tabular-nums'],
              }}>
              {formatYen(item.amountYen)}
            </Text>
          </View>
        </Pressable>
      </Link.Trigger>
      <Link.Menu>
        <Link.MenuAction title="編集" icon="pencil" onPress={() => router.push(href)} />
        <Link.MenuAction
          title="削除"
          icon="trash"
          destructive
          onPress={() => confirmDelete(item, remove)}
        />
      </Link.Menu>
    </Link>
  );
}
