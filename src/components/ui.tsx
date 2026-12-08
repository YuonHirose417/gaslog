import { useState, type ReactNode } from 'react';
import {
  Pressable,
  Text,
  TextInput,
  View,
  type PressableProps,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import Animated from 'react-native-reanimated';

import { useColors } from '@/theme';

/** 押した瞬間に 0.97 へ縮む（指を置いた時点でフィードバックを返す） */
export function PressableScale({
  children,
  style,
  ...props
}: Omit<PressableProps, 'style' | 'children'> & {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const [pressed, setPressed] = useState(false);
  return (
    <Pressable
      {...props}
      onPressIn={(e) => {
        setPressed(true);
        props.onPressIn?.(e);
      }}
      onPressOut={(e) => {
        setPressed(false);
        props.onPressOut?.(e);
      }}>
      <Animated.View
        style={[
          style,
          {
            transform: [{ scale: pressed ? 0.97 : 1 }],
            transitionProperty: 'transform',
            transitionDuration: 120,
            transitionTimingFunction: 'ease-out',
          },
        ]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

/** iOS の inset grouped リストの1グループ（見出し・本体・脚注） */
export function Section({
  title,
  footer,
  children,
  style,
}: {
  title?: string;
  footer?: ReactNode;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const colors = useColors();
  return (
    <View style={{ gap: 6 }}>
      {title ? (
        <Text style={{ color: colors.secondaryLabel, fontSize: 13, paddingHorizontal: 16 }}>
          {title}
        </Text>
      ) : null}
      <View
        style={[
          {
            backgroundColor: colors.card,
            borderRadius: 26,
            borderCurve: 'continuous',
            overflow: 'hidden',
          },
          style,
        ]}>
        {children}
      </View>
      {footer ? (
        typeof footer === 'string' ? (
          <Text style={{ color: colors.secondaryLabel, fontSize: 13, paddingHorizontal: 16 }}>
            {footer}
          </Text>
        ) : (
          footer
        )
      ) : null}
    </View>
  );
}

/** グループ内の行の区切り線（左を本文に揃える） */
export function Separator() {
  const colors = useColors();
  return <View style={{ height: 0.5, marginLeft: 16, backgroundColor: colors.separator }} />;
}

/** ラベル＋数値入力の1行（単位は右に添える） */
export function InputRow({
  label,
  unit,
  autoValue,
  error,
  ...props
}: TextInputProps & {
  label: string;
  unit?: string;
  /** 自動計算した値（入力が空のときに薄く表示する） */
  autoValue?: string | null;
  error?: string | null;
}) {
  const colors = useColors();
  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          minHeight: 52,
          paddingHorizontal: 16,
          gap: 12,
        }}>
        <Text style={{ color: colors.label, fontSize: 17, minWidth: 88 }}>{label}</Text>
        <TextInput
          placeholderTextColor={colors.tertiaryLabel as string}
          selectionColor={colors.tint}
          {...props}
          placeholder={autoValue ? `自動 ${autoValue}` : props.placeholder}
          style={{
            flex: 1,
            minWidth: 0,
            fontSize: 17,
            textAlign: 'right',
            color: colors.label,
            paddingVertical: 14,
            fontVariant: ['tabular-nums'],
          }}
        />
        {unit ? (
          <Text style={{ color: colors.secondaryLabel, fontSize: 17, minWidth: 34 }}>{unit}</Text>
        ) : null}
      </View>
      {error ? (
        <Text style={{ color: colors.red, fontSize: 13, paddingHorizontal: 16, paddingBottom: 10 }}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

/** 主要な操作のボタン（塗り） */
export function PrimaryButton({
  title,
  onPress,
  disabled,
}: {
  title: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  const colors = useColors();
  return (
    <PressableScale
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      hitSlop={8}
      style={{
        backgroundColor: colors.tint,
        borderRadius: 100,
        paddingVertical: 15,
        alignItems: 'center',
        opacity: disabled ? 0.4 : 1,
      }}>
      <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: '600' }}>{title}</Text>
    </PressableScale>
  );
}
