@echo off
title Hola Gifts - Full Stack Launcher
echo [1/3] Starting local MySQL 8.4 server...
start "Hola Gifts MySQL" /MIN "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" --defaults-file="%~dp0database\my.ini"

echo Waiting for MySQL 8.4 to become ready...
set /a tries=0
:wait_mysql
set /a tries+=1
"C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqladmin.exe" -h 127.0.0.1 -P 3306 -u root ping >nul 2>&1
if %ERRORLEVEL%==0 goto mysql_ready
if %tries% GEQ 20 (
  echo [WARN] MySQL did not respond in time. Continuing anyway...
  goto mysql_ready
)
timeout /t 1 /nobreak >nul
goto wait_mysql

:mysql_ready
echo [2/3] Opening Hola Gifts Storefront...
start "" "%~dp0frontend\index.html"
echo [3/3] Starting FastAPI Backend...
cd /d "%~dp0backend"
"%~dp0backend\.venv\Scripts\python.exe" -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
pause
