@echo off
title Hola Gifts - Full Stack Launcher
echo [1/3] Starting local MySQL 8.4 server...
start "Hola Gifts MySQL" /MIN "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe" --defaults-file="%~dp0database\my.ini"
timeout /t 4 /nobreak >nul
echo [2/3] Opening Hola Gifts Storefront...
start "" "%~dp0frontend\index.html"
echo [3/3] Starting FastAPI Backend...
cd /d "%~dp0backend"
"%~dp0backend\.venv\Scripts\python.exe" -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
pause
