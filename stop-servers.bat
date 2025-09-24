@echo off
echo Stopping Issue Tracker servers...

echo Stopping processes on ports 8001 and 4201...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8001') do taskkill /f /pid %%a 2>nul
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :4201') do taskkill /f /pid %%a 2>nul

echo Servers stopped.
pause