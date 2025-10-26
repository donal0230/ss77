@echo off
echo ========================================
echo    핫마켓 로컬 테스트 서버 시작
echo ========================================
echo.

cd /d "%~dp0"

echo Node.js가 설치되어 있는지 확인 중...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Node.js가 설치되어 있지 않습니다.
    echo Python 서버를 사용합니다...
    goto :python_server
)

echo Node.js 서버를 시작합니다...
echo 브라우저가 자동으로 열립니다...
echo.
echo 서버를 중지하려면 Ctrl+C를 누르세요
echo ========================================

start http://localhost:3000
node local-test-server.js
goto :end

:python_server
echo Python이 설치되어 있는지 확인 중...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo Python도 설치되어 있지 않습니다.
    echo index.html 파일을 직접 열어드립니다...
    start index.html
    goto :end
)

echo Python 서버를 시작합니다...
echo 브라우저가 자동으로 열립니다...
echo.
echo 서버를 중지하려면 Ctrl+C를 누르세요
echo ========================================

start http://localhost:8000
python -m http.server 8000

:end
pause