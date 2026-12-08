@AGENTS.md

## 開発の進め方（GasLog）

- ガソリン代を月にどれだけ使っているか把握するための iOS アプリ。App Store でのリリースが目標。
- 構成は SubscBox と同じ（Expo / TypeScript / Expo Router / expo-sqlite / zustand、バックエンドなし）。
- 計算ロジックは `src/domain/` に置き、`__tests__/` にテストを書く。画面は `src/app/`。
- 作業の最後に `npm run typecheck`・`npm run lint`・`npm test` を通す。
