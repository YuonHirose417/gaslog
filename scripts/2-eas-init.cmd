@echo off
rem EAS にプロジェクトを作る（Claude が用意したスクリプト）。結果は scripts\2-eas-init.log に書く
chcp 65001 >nul
cd /d "%~dp0.."
set LOG=scripts\2-eas-init.log
echo === start %date% %time% === > %LOG%
call npx --yes eas-cli@latest whoami >> %LOG% 2>&1
call npx --yes eas-cli@latest init --non-interactive --force >> %LOG% 2>&1
echo exit=%errorlevel% >> %LOG%
echo === done %date% %time% === >> %LOG%
