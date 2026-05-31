@echo off
REM FastAPI Server Startup Script
REM This script ensures the server runs from the correct directory
echo Starting Job4Hope FastAPI Server...
cd /d "%~dp0"
python -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
