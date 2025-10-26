@echo off
echo ========================================
echo    핫마켓 서버를 시작합니다...
echo ========================================
echo.

cd /d "%~dp0"

echo Node.js가 설치되어 있는지 확인 중...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js가 설치되어 있지 않습니다.
    echo Node.js를 설치하거나 Python 서버를 사용해주세요.
    pause
    exit /b 1
)

echo 서버 디렉토리로 이동...
cd server

echo 필요한 패키지 설치 중...
npm install

echo 서버를 시작합니다...
echo 브라우저에서 http://localhost:5000 으로 접속하세요
echo.
echo 서버를 중지하려면 Ctrl+C를 누르세요
echo ========================================

node index.js

pause



