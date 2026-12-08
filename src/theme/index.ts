import { Color } from 'expo-router';
import { useColorScheme, type ColorValue } from 'react-native';

/**
 * iOS はシステムの意味色（ダークモード・高コントラストに自動で追従）を使う。
 * Web（開発時の確認用）は同じ見た目の固定色で代用する。
 */
const isIOS = process.env.EXPO_OS === 'ios';

const webLight = {
  background: '#F2F2F7',
  card: '#FFFFFF',
  label: '#000000',
  secondaryLabel: 'rgba(60, 60, 67, 0.6)',
  tertiaryLabel: 'rgba(60, 60, 67, 0.3)',
  separator: 'rgba(60, 60, 67, 0.29)',
  fill: 'rgba(120, 120, 128, 0.16)',
  tint: '#FF9500',
  tintSoft: 'rgba(255, 149, 0, 0.22)',
  red: '#FF3B30',
  green: '#34C759',
};

const webDark: typeof webLight = {
  background: '#000000',
  card: '#1C1C1E',
  label: '#FFFFFF',
  secondaryLabel: 'rgba(235, 235, 245, 0.6)',
  tertiaryLabel: 'rgba(235, 235, 245, 0.3)',
  separator: 'rgba(84, 84, 88, 0.6)',
  fill: 'rgba(120, 120, 128, 0.36)',
  tint: '#FF9F0A',
  tintSoft: 'rgba(255, 159, 10, 0.28)',
  red: '#FF453A',
  green: '#30D158',
};

export type Colors = { [K in keyof typeof webLight]: ColorValue } & {
  /** Reanimated や文字列しか受け付けない props 用（意味色は使えない） */
  tintHex: string;
};

const iosColors: Omit<Colors, 'tintHex'> = {
  background: Color.ios.systemGroupedBackground,
  card: Color.ios.secondarySystemGroupedBackground,
  label: Color.ios.label,
  secondaryLabel: Color.ios.secondaryLabel,
  tertiaryLabel: Color.ios.tertiaryLabel,
  separator: Color.ios.separator,
  fill: Color.ios.tertiarySystemFill,
  tint: Color.ios.systemOrange,
  tintSoft: webLight.tintSoft,
  red: Color.ios.systemRed,
  green: Color.ios.systemGreen,
};

export function useColors(): Colors {
  // ダークモード切り替え時に再描画させるため、iOS でも必ず呼ぶ
  const scheme = useColorScheme();
  const web = scheme === 'dark' ? webDark : webLight;
  if (isIOS) {
    return {
      ...iosColors,
      tintSoft: web.tintSoft,
      tintHex: web.tint,
    };
  }
  return { ...web, tintHex: web.tint };
}
