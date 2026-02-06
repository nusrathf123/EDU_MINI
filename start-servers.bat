@echo off
echo Starting EduMini Server (Unified on Port 5000)...
echo.

echo Starting Unified Server (Port 5000 - Frontend + Backend)...
start cmd /k "cd backend && node server.js"

echo.
echo Server started!
echo.
echo Access the application at:
echo Home:     http://127.0.0.1:5000/
echo Login:    http://127.0.0.1:5000/auth.html
echo Dashboard: http://127.0.0.1:5000/dashboard.html
echo API Health: http://127.0.0.1:5000/health
echo.
echo Press any key to exit...
pause > nul
