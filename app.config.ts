import type { ConfigContext, ExpoConfig } from 'expo/config';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  // アプリ名（ホーム画面の表示名にもなる）。App Store Connect のアプリ名も GasLog
  name: 'GasLog',
  slug: 'gaslog',
  // EAS（Expo アカウント yuon）。SubscBox・hairlog と同じアカウント
  owner: 'yuon',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'gaslog',
  userInterfaceStyle: 'automatic',
  ios: {
    // ホーム画面のアプリアイコン（1024×1024・透過なし。元の図は assets/images/icon-source.svg）
    icon: './assets/images/icon.png',
    bundleIdentifier: 'com.yuonhirose.gaslog',
    supportsTablet: false,
    config: {
      usesNonExemptEncryption: false,
    },
  },
  android: {
    package: 'com.yuonhirose.gaslog',
  },
  web: {
    output: 'static',
  },
  plugins: [
    'expo-router',
    'expo-sqlite',
    // 広告（無料版のみ・非パーソナライズ。ATT は使わないので userTrackingUsageDescription は設定しない）
    [
      'react-native-google-mobile-ads',
      {
        // 未設定時は Google のテスト用アプリ ID（本番では EAS の環境変数に本物を設定する）
        iosAppId:
          process.env.EXPO_PUBLIC_ADMOB_IOS_APP_ID || 'ca-app-pub-3940256099942544~1458002511',
        androidAppId: 'ca-app-pub-3940256099942544~3347511713',
        // 同意の確認より前に計測を始めない
        delayAppMeasurementInit: true,
        // Google の SKAdNetwork ID（他の広告ネットワークを使う場合は追加する）
        skAdNetworkItems: ['cstr6suwn9.skadnetwork'],
      },
    ],
    [
      'expo-splash-screen',
      {
        backgroundColor: '#F2F2F7',
        image: './assets/images/splash-icon.png',
        // 角丸のアプリアイコンを中央に出す
        imageWidth: 120,
        dark: { backgroundColor: '#000000' },
      },
    ],
  ],
  extra: {
    ...config.extra,
    eas: { projectId: '888c26a9-7231-490d-a255-9e5116a93769' },
  },
  experiments: {
    reactCompiler: true,
  },
});
