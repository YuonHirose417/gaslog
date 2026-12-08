import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { PrimaryButton } from '@/components/ui';
import { useAdsBootstrap } from '@/features/ads/useAdsBootstrap';
import { ensureSubscribed } from '@/features/premium/usePremium';
import { useGasStore } from '@/features/store';
import { useColors } from '@/theme';

export default function RootLayout() {
  const colors = useColors();
  const status = useGasStore((s) => s.status);
  const load = useGasStore((s) => s.load);

  useEffect(() => {
    load();
    // プレミアムの購入状態の確認を始める（無料版と分かったら広告を準備する）
    ensureSubscribed();
  }, [load]);
  useAdsBootstrap(status === 'ready');

  if (status !== 'ready') {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          gap: 20,
          padding: 32,
          backgroundColor: colors.background,
        }}>
        {status === 'loading' ? (
          <ActivityIndicator />
        ) : (
          <>
            <Text style={{ color: colors.label, fontSize: 17, textAlign: 'center' }} selectable>
              データを読み込めませんでした
            </Text>
            <View style={{ alignSelf: 'stretch' }}>
              <PrimaryButton title="もう一度試す" onPress={load} />
            </View>
          </>
        )}
      </View>
    );
  }

  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerTransparent: process.env.EXPO_OS === 'ios',
          headerShadowVisible: false,
          headerLargeTitleShadowVisible: false,
          headerLargeStyle: { backgroundColor: 'transparent' },
          headerStyle:
            process.env.EXPO_OS === 'ios' ? undefined : { backgroundColor: colors.background },
          headerTitleStyle: { color: colors.label as string },
          headerTintColor: colors.tintHex,
          headerBackButtonDisplayMode: 'minimal',
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen
          name="index"
          options={{ title: 'ガソリン代', headerLargeTitleEnabled: true }}
        />
        <Stack.Screen name="history" options={{ title: '履歴', headerLargeTitleEnabled: true }} />
        <Stack.Screen name="settings" options={{ title: '設定' }} />
        <Stack.Screen
          name="vehicle"
          options={{
            presentation: 'modal',
            title: '車',
            headerTransparent: false,
            headerStyle: { backgroundColor: colors.background as string },
          }}
        />
        <Stack.Screen
          name="paywall"
          options={{
            presentation: 'modal',
            title: '',
            headerTransparent: false,
            headerStyle: { backgroundColor: colors.background as string },
          }}
        />
        <Stack.Screen
          name="add"
          options={{
            presentation: 'modal',
            title: '給油を記録',
            headerTransparent: false,
            headerStyle: { backgroundColor: colors.background as string },
          }}
        />
      </Stack>
    </>
  );
}
