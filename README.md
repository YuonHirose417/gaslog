# GasLog（仮）

月のガソリン代を把握するための iOS アプリ。

## できること（v0.1）

- 給油の記録：入力は「日付・金額・満タンにしたか」だけ（メモは任意）
- 車ごとに分ける：ホーム・履歴の上で「すべて／車ごと」を切り替え、記録するときに車を選ぶ（車が2台以上のとき）
- 記録の編集・削除（一覧の行をタップ、iOS は長押しでメニュー）
- ホーム：今月の合計と給油回数、先月との差、月の予算と残り（8割を超えたら赤で表示）
- 月別の棒グラフ（直近6か月、過去の平均・予算ラインつき）
- 月ごとにまとめた給油の履歴

## 無料版とプレミアム

|              | 無料版                                                | プレミアム（月額・年額のサブスク） |
| ------------ | ----------------------------------------------------- | ---------------------------------- |
| 広告         | ホームと履歴の末尾にバナー（AdMob、非パーソナライズ） | なし                               |
| 登録できる車 | 1台                                                   | 何台でも                           |

上限は `src/features/premium/limits.ts` の `FREE_LIMITS` だけで決めている。

### リリース前にやること

1. **RevenueCat**：Entitlement `pro` を作り、current の Offering に月額（Monthly）と年額（Annual）の Package を入れる。App Store Connect に自動更新サブスクリプション（同じサブスクリプショングループ）を2つ作ってつなぐ
2. **AdMob**：アプリとバナー広告ユニットを作る
3. **.env**：`.env.example` をコピーして `.env` を作り、RevenueCat の公開用 iOS キーと AdMob の ID を入れる（EAS Build では同じ名前の環境変数を EAS に登録する）
4. **プライバシーポリシー**：`src/constants/app.ts` の `PRIVACY_POLICY_URL` にページを公開する（まだ無い）。App Store Connect のプライバシーポリシー欄にも同じ URL を入れる
5. **利用規約（EULA）**：Apple の標準 EULA を使う。App Store の説明文の最後に `利用規約: https://www.apple.com/legal/internet-services/itunes/dev/stdeula/` を載せる

開発中（`__DEV__`）や Expo Go・Web・キー未設定のときは、テスト用の月額・年額プランが表示され、押すとそのままプレミアムになる（`MockPremiumService`）。本番ビルドでキーが無いときは「ストアに接続できませんでした」と表示する。

## 構成

| 役割           | 使っているもの                               |
| -------------- | -------------------------------------------- |
| フレームワーク | Expo SDK 58 / React Native 0.88 / TypeScript |
| 画面遷移       | Expo Router（`src/app/`）                    |
| データ保存     | expo-sqlite（端末内のみ、バックエンドなし）  |
| 状態管理       | zustand                                      |
| テスト         | jest-expo                                    |

```
src/
  app/          画面（index=ホーム, add=記録・編集, history=履歴, settings=設定）
  components/   UI 部品・グラフ
  db/           SQLite（マイグレーション・読み書き）
  domain/       計算ロジック（金額の読み取り・並び替え・月別集計）
  features/     zustand のストア・プレミアム・広告
  services/     RevenueCat と AdMob（使えない環境では空の実装）
__tests__/      計算ロジックのテスト
```

## 動かし方（Windows / PowerShell）

```powershell
cd C:\Users\yuonh\gaslog
npm install
```

### ブラウザで画面を確認する

```powershell
npx expo start --web
```

### iPhone で動かす

SubscBox と同じく、開発ビルド（expo-dev-client）を EAS で作って iPhone に入れる。

```powershell
npx eas-cli@latest init          # 初回だけ。表示に従って projectId を app.config.ts に設定する
npx eas-cli@latest build --profile development --platform ios
npx expo start --dev-client      # iPhone に入れた開発ビルドから接続する
```

## UI の方針

skills.sh のスキル（expo/skills の expo-native-ui・expo-router・expo-ui、emilkowalski/skills の apple-design・animate-expo）に沿っている。

- iOS 標準の見た目：大きなタイトル、inset grouped のリスト、システムの意味色（ダークモードに自動対応）
- 追加ボタンは右上の「＋」（iOS ではフローティングボタンを使わない）
- 記録画面は「キャンセル／保存」をヘッダーに置き、キーボードで保存ボタンが隠れないようにする
- 入力は覚えていられる項目だけ（走行距離・給油量・単価は入力しない）
- 押した瞬間に 0.97 へ縮むフィードバック（120ms）、保存時は成功の触覚フィードバック
- 履歴の行は長押しで「編集・削除」のメニュー（iOS）
- Web は開発時の確認用。日付ピッカー・長押しメニュー・ツールバーは Web では代わりの表示になる

## チェック

```powershell
npm run typecheck
npm run lint
npm test
```

## このあとやること

- アプリアイコン・スプラッシュ画面
- ホーム画面ウィジェット（expo-widgets）
- CSV 書き出し
