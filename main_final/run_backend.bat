@echo off
echo ===================================
echo Starting Job4Hope Backend
echo ===================================

cd backend

echo [1/3] Creating/Checking Virtual Environment...
if not exist venv (
    python -m venv venv
    echo Virtual environment created.
)

call venv\Scripts\activate

echo [2/3] Installing Dependencies...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo Error installing dependencies.
    pause
    exit /b
)

echo [3/3] Starting Server...
echo Server running at http://localhost:8000
echo Documentation at http://localhost:8000/docs
echo Press Ctrl+C to stop.
uvicorn main:app --reload

pause
