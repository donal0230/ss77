@echo off
echo 핫마켓 전체 시스템을 시작합니다...

echo 서버 설치 중...
cd server
call npm install
if errorlevel 1 (
    echo 서버 설치 실패
    pause
    exit /b 1
)

echo 클라이언트 설치 중...
cd ..\client
call npm install
if errorlevel 1 (
    echo 클라이언트 설치 실패
    pause
    exit /b 1
)

echo 모든 설치가 완료되었습니다.
echo 서버와 클라이언트를 동시에 시작합니다...

cd ..
start "핫마켓 서버" cmd /k "cd server && npm run dev"
timeout /t 3 /nobreak > nul
start "핫마켓 클라이언트" cmd /k "cd client && npm start"

echo 시스템이 시작되었습니다.
echo 서버: http://localhost:5000
echo 클라이언트: http://localhost:3000
pause



