import Ionicons from '@expo/vector-icons/Ionicons';
import { Stack } from 'expo-router';
import type { SFSymbol } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { Pressable, Text, View } from 'react-native';

import { useColors } from '@/theme';

export type HeaderAction = {
  label: string;
  /** iOS の SF Symbol。指定しなければ文字のボタン */
  icon?: SFSymbol;
  /** Web（開発時の確認用）で使うアイコン */
  webIcon?: ComponentProps<typeof Ionicons>['name'];
  onPress: () => void;
  /** 「保存」など、その画面で一番大事な操作 */
  prominent?: boolean;
  disabled?: boolean;
};

/**
 * ヘッダーのボタン。iOS はネイティブのツールバー（Stack.Toolbar）、
 * Web は通常の headerLeft / headerRight で同じ操作を出す。
 */
export function HeaderActions({
  left = [],
  right = [],
}: {
  left?: HeaderAction[];
  right?: HeaderAction[];
}) {
  const colors = useColors();

  if (process.env.EXPO_OS === 'ios') {
    return (
      <>
        {left.length > 0 ? (
          <Stack.Toolbar placement="left">
            {left.map((a) => (
              <Stack.Toolbar.Button
                key={a.label}
                icon={a.icon}
                onPress={a.onPress}
                disabled={a.disabled}
                variant={a.prominent ? 'done' : 'plain'}
                accessibilityLabel={a.label}>
                {a.icon ? undefined : a.label}
              </Stack.Toolbar.Button>
            ))}
          </Stack.Toolbar>
        ) : null}
        {right.length > 0 ? (
          <Stack.Toolbar placement="right">
            {right.map((a) => (
              <Stack.Toolbar.Button
                key={a.label}
                icon={a.icon}
                onPress={a.onPress}
                disabled={a.disabled}
                variant={a.prominent ? 'done' : 'plain'}
                accessibilityLabel={a.label}>
                {a.icon ? undefined : a.label}
              </Stack.Toolbar.Button>
            ))}
          </Stack.Toolbar>
        ) : null}
      </>
    );
  }

  const render = (actions: HeaderAction[]) =>
    function HeaderButtons() {
      return (
        <View style={{ flexDirection: 'row', gap: 18, paddingHorizontal: 8 }}>
          {actions.map((a) => (
            <Pressable
              key={a.label}
              accessibilityLabel={a.label}
              accessibilityRole="button"
              disabled={a.disabled}
              onPress={a.onPress}
              hitSlop={10}
              style={{ opacity: a.disabled ? 0.35 : 1 }}>
              {a.webIcon ? (
                <Ionicons name={a.webIcon} size={24} color={colors.tintHex} />
              ) : (
                <Text
                  style={{
                    color: colors.tint,
                    fontSize: 17,
                    fontWeight: a.prominent ? '600' : '400',
                  }}>
                  {a.label}
                </Text>
              )}
            </Pressable>
          ))}
        </View>
      );
    };

  return (
    <Stack.Screen
      options={{
        ...(left.length > 0 ? { headerLeft: render(left) } : {}),
        ...(right.length > 0 ? { headerRight: render(right) } : {}),
      }}
    />
  );
}
