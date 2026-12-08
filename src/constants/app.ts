import Constants from 'expo-constants';

/** アプリのバージョン（app.config.ts の version） */
export const APP_VERSION = Constants.expoConfig?.version ?? '1.0.0';

/** お問い合わせ先 */
export const SUPPORT_CONTACT = 'yuon.hirose.info@gmail.com';

/**
 * サポート・プライバシーポリシーの公開先（GitHub Pages。リポジトリの docs/ フォルダを公開する）。
 * App Store Connect にも同じ URL を登録する。
 */
export const LEGAL_BASE_URL = 'https://yuonhirose417.github.io/gaslog';
export const PRIVACY_POLICY_URL = `${LEGAL_BASE_URL}/privacy.html`;

/** 利用規約（EULA）。Apple の標準 EULA を使う（App Store の説明文にも同じリンクを載せる） */
export const TERMS_URL = 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';

/** サブスクリプションの管理（解約）画面 */
export const MANAGE_SUBSCRIPTIONS_URL = 'https://apps.apple.com/account/subscriptions';
