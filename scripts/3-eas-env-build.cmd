@echo off
rem EAS に環境変数を登録して、本番ビルド → App Store Connect へアップロードする（Claude が用意したスクリプト）
rem 途中で Apple ID のサインインを聞かれたら、画面の指示に従って入力してください
chcp 65001 >nul
cd /d "%~dp0.."
echo === GitHub に最新の設定を push ===
git add assets/images/icon.png assets/images/splash-icon.png scripts/3-eas-env-build.cmd
git -c core.autocrlf=true commit -m "アイコンとスプラッシュ画像を新しいデザインに差し替え" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -m "Claude-Session: https://claude.ai/code/session_014unfbzbX3aNFPJ7Q5fU9MT"
git push origin main
echo === EAS の環境変数を登録してビルド ===
  call npx --yes eas-cli@latest env:set --name EXPO_PUBLIC_REVENUECAT_IOS_KEY --value appl_WUqGxCxniGfpiKHjZljNqvElETb --environment production --visibility plaintext --environment development --non-interactive
  call npx --yes eas-cli@latest env:set --name EXPO_PUBLIC_ADMOB_IOS_APP_ID --value ca-app-pub-2751115733594073~4458168376 --environment production --visibility plaintext --environment development --non-interactive
  call npx --yes eas-cli@latest env:set --name EXPO_PUBLIC_ADMOB_IOS_BANNER_ID --value ca-app-pub-2751115733594073/6609688996 --environment production --visibility plaintext --environment development --non-interactive
call npx --yes eas-cli@latest env:list --environment production
call npx --yes eas-cli@latest build --profile production --platform ios --auto-submit
echo.
echo 終わりました。このウィンドウは閉じてかまいません。
pause
