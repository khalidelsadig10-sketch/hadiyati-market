@echo off
title Hola Gifts - Backend Server
echo Starting Hola Gifts FastAPI Backend...
start "" "%~dp0frontend\index.html"
cd /d "%~dp0backend"
"%~dp0backend\.venv\Scripts\python.exe" -m uvicorn main:app --host 127.0.0.1 --port 8000 --reload
pause
