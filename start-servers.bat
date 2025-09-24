@echo off
echo Starting Issue Tracker Application...
echo.

echo Starting Backend Server (FastAPI on port 8001)...
start "Backend Server" cmd /k "cd /d "e:\small issue tracker" && python -m uvicorn main:app --host 127.0.0.1 --port 8001 --reload"

echo Waiting for backend to start...
timeout /t 5 /nobreak >nul

echo Starting Frontend Server (Angular on port 4201)...
start "Frontend Server" cmd /k "cd /d "e:\small issue tracker\issue-tracker-frontend" && ng serve --port 4201 --host 0.0.0.0"

echo.
echo Servers are starting...
echo Backend: http://localhost:8001
echo Frontend: http://localhost:4201
echo.
echo Wait a few seconds then open your browser to: http://localhost:4201
echo.
pause