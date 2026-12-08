# GasLog App Store 掲載情報

App Store Connect の「1.0 提出準備中」と「App 情報」に入れる文面です。文字数は上限内に収めています。

## 名前（30文字まで）

```
GasLog
```

## サブタイトル（30文字まで・「App 情報」）

```
ガソリン代を月ごとにかんたん記録
```

## プロモーション用テキスト（170文字まで。審査なしでいつでも変更できる）

```
給油したら、金額と日付を入れるだけ。今月いくらガソリン代を使ったか、先月とくらべてどうか、予算まであといくらかが、ひと目でわかります。走行距離やリッター数の入力はいりません。
```

## キーワード（100文字まで・半角カンマ区切り・スペースなし）

```
ガソリン代,給油,燃料費,ガソリン,車,家計簿,記録,出費,節約,予算,マイカー,車検,カーライフ,ドライブ,満タン
```

## 概要（4000文字まで）

```
GasLog は、毎月のガソリン代を手軽に記録して、使いすぎに気づけるアプリです。

給油のたびに入れるのは「日付」と「金額」、それに「満タンにしたか」だけ。走行距離やリッター数のように、覚えていられない数字を入れる必要はありません。

■ 今月のガソリン代がひと目でわかる
・ホームに今月の合計と給油した回数を大きく表示
・先月とくらべて増えたか減ったかもすぐにわかります

■ 月の予算
・月の予算を決めておくと、残りの金額を表示します
・予算の8割を超えると赤で知らせます

■ 月別のグラフ
・直近6か月のガソリン代を棒グラフで表示
・過去の平均や予算の線とくらべられます

■ 履歴
・月ごとにまとめた給油の記録
・タップで編集、長押しで編集・削除

■ プレミアム（月額・年額の自動更新サブスクリプション）
・広告を表示しません
・車を何台でも登録して、車ごとにガソリン代を分けて見られます（無料版は1台）

■ プライバシー
・アカウント登録は不要です
・給油の記録は iPhone の中にだけ保存し、外部に送信しません

プライバシーポリシー：https://yuonhirose417.github.io/gaslog/privacy.html
利用規約（EULA）：https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
```

## URL

| 項目                                             | 値                                                    |
| ------------------------------------------------ | ----------------------------------------------------- |
| サポート URL                                     | `https://yuonhirose417.github.io/gaslog/`             |
| マーケティング URL | `https://yuonhirose417.github.io/gaslog/`（AdMob はこの URL と同じドメインの app-ads.txt を確認する） |
| プライバシーポリシー URL（「App プライバシー」） | `https://yuonhirose417.github.io/gaslog/privacy.html` |

## カテゴリ

- プライマリ：ファイナンス
- セカンダリ：ユーティリティ

## バージョン・著作権

- バージョン：`1.0.0`
- 著作権：`2026 Yuon Hirose`

## アプリ内課金（自動更新サブスクリプション）

| 参照名                 | 製品 ID                                 | 期間  | 価格    | 表示名             |
| ---------------------- | --------------------------------------- | ----- | ------- | ------------------ |
| GasLog Premium Monthly | `com.yuonhirose.gaslog.premium.monthly` | 1か月 | 200円   | プレミアム（月額） |
| GasLog Premium Yearly  | `com.yuonhirose.gaslog.premium.yearly`  | 1年   | 2,000円 | プレミアム（年額） |

- サブスクリプショングループ：`GasLog Premium`（2つとも同じグループ）
- 説明（55文字まで）：`広告なし・車を何台でも登録`
- RevenueCat：Entitlement `pro`、current の Offering に Monthly と Annual の Package

## App Review に関する情報

- サインイン情報：「サインインが必要です」のチェックを外す（アカウント機能なし）
- 添付ファイル：なし

### メモ（4000文字まで）

```
No sign-in is required. All records are stored on the device.

How to use the app:
1. Tap the "+" button at the top right of the home screen.
2. Enter the amount, choose the date, and set whether the tank was filled up, then tap "保存" (Save).
3. The home screen shows this month's total, a 6-month bar chart, and recent records. Tap "設定" (gear icon, top left) to set a monthly budget.

Auto-renewable subscriptions (one subscription group "GasLog Premium"):
- Monthly (com.yuonhirose.gaslog.premium.monthly)
- Yearly (com.yuonhirose.gaslog.premium.yearly)
Premium removes ads and allows registering more than one car (the free version allows one car).
To open the purchase screen: Settings (gear icon) > "GasLog プレミアム", or Settings > "車を追加" (Add car) when one car is already registered. "購入を復元" (Restore Purchases) is on the purchase screen. The subscription title, length, price, auto-renewal terms, and links to the Privacy Policy and Terms of Use (EULA) are shown on the purchase screen.

Ads: the free version shows non-personalized banner ads (Google AdMob). The app does not request App Tracking Transparency permission.
```

## App のプライバシー（App Store Connect）

Google AdMob の公開資料（https://developers.google.com/admob/ios/data-disclosure）と RevenueCat の案内に合わせて申告する。

- データを収集する：はい
- 購入 → 購入履歴（RevenueCat）：App の機能・分析／ユーザにリンク：いいえ／トラッキング：いいえ
- 識別子 → デバイス ID（AdMob）：サードパーティ広告・分析／ユーザにリンク：いいえ／トラッキング：いいえ
- 位置情報 → おおよその場所（AdMob、IP アドレスから推定）：サードパーティ広告・分析／ユーザにリンク：いいえ／トラッキング：いいえ
- 使用状況データ → 広告データ・その他の使用状況データ（AdMob）：サードパーティ広告・分析／ユーザにリンク：いいえ／トラッキング：いいえ
- 診断 → クラッシュデータ・パフォーマンスデータ（AdMob）：サードパーティ広告・分析・App の機能／ユーザにリンク：いいえ／トラッキング：いいえ

## ビルド・暗号化

`app.config.ts` に `usesNonExemptEncryption: false` を設定済みなので、輸出コンプライアンス書類は不要。
