@echo off
echo 핫마켓 서버를 시작합니다...
cd /d "%~dp0"
python -m http.server 8000
pause



