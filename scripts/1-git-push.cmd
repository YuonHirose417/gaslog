@echo off
rem GitHub に最初の push をする（Claude が用意したスクリプト）。結果は scripts\1-git-push.log に書く
chcp 65001 >nul
cd /d "%~dp0.."
set LOG=scripts\1-git-push.log
echo === start %date% %time% === > %LOG%
git --version >> %LOG% 2>&1
if not exist .git git init >> %LOG% 2>&1
git config user.email yuon.hirose.info@gmail.com >> %LOG% 2>&1
git add -A >> %LOG% 2>&1
git -c core.autocrlf=true commit -m "GasLog: 最初のバージョン（給油の記録・車ごとの管理・サブスクと広告・公開ページ）" -m "Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>" -m "Claude-Session: https://claude.ai/code/session_014unfbzbX3aNFPJ7Q5fU9MT" >> %LOG% 2>&1
git branch -M main >> %LOG% 2>&1
git remote get-url origin >nul 2>&1 || git remote add origin https://github.com/YuonHirose417/gaslog.git
git push -u origin main >> %LOG% 2>&1
echo exit=%errorlevel% >> %LOG%
echo === npm install === >> %LOG%
call npm install --no-audit --no-fund >> %LOG% 2>&1
echo npm_exit=%errorlevel% >> %LOG%
echo === done %date% %time% === >> %LOG%
