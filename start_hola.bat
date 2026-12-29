@echo off
title Hadiyati Market - Full Stack Launcher
echo [1/3] Starting local MySQL 8.4 server...
start "Hadiyati MySQL" /MIN "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" --defaults-file="%~dp0database\my.ini"

echo Waiting for MySQL 8.4 on port 3306...
set /a tries=0
:wait_mysql
set /a tries+=1
powershell -NoProfile -Command "if ((New-Object Net.Sockets.TcpClient).ConnectAsync('127.0.0.1', 3306).Wait(400)) { exit 0 } else { exit 1 }" >nul 2>&1
if %ERRORLEVEL%==0 goto mysql_ready
if %tries% GEQ 20 (
  echo [WARN] MySQL did not respond in time. Continuing anyway...
  goto mysql_ready
)
timeout /t 1 /nobreak >nul
goto wait_mysql

:mysql_ready
echo [2/3] Opening Hadiyati Market Storefront...
start "" "%~dp0frontend\index.html"
echo [3/3] Starting FastAPI Backend...
cd /d "%~dp0backend"
"%~dp0backend\.venv\Scripts\python.exe" -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
pause
