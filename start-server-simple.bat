@echo off
echo ========================================
echo    핫마켓 서버 시작
echo ========================================
echo.

cd /d "%~dp0"

echo Node.js 서버를 시작합니다...
echo 브라우저가 자동으로 열립니다...
echo.
echo 서버를 중지하려면 Ctrl+C를 누르세요
echo ========================================

start http://localhost:3000
node local-test-server.js

pause



