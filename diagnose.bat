@echo off
echo ========================================
echo EduMini Network Diagnostic
echo ========================================
echo.

echo 1. Checking Node.js processes...
powershell -Command "Get-Process node -ErrorAction SilentlyContinue | Measure-Object | Select-Object -ExpandProperty Count" > temp_count.txt 2>nul
set /p NODE_COUNT=<temp_count.txt
if %NODE_COUNT% gtr 0 (
    echo    OK: Found %NODE_COUNT% Node.js process(es)
) else (
    echo    ERROR: No Node.js processes found
)
del temp_count.txt 2>nul
echo.

echo 2. Checking port bindings...
netstat -ano | findstr ":5000 " >nul 2>&1
if %errorlevel% equ 0 (
    echo    OK: Port 5000 is listening
) else (
    echo    ERROR: Port 5000 is not listening
)

netstat -ano | findstr ":3000 " >nul 2>&1
if %errorlevel% equ 0 (
    echo    OK: Port 3000 is listening
) else (
    echo    ERROR: Port 3000 is not listening
)
echo.

echo 3. Testing HTTP connectivity...
powershell -Command "try { Invoke-WebRequest -Uri 'http://127.0.0.1:3000/' -TimeoutSec 5 -ErrorAction Stop | Out-Null; Write-Host '    OK: Frontend server responding' } catch { Write-Host '    ERROR: Frontend server not responding' }"
powershell -Command "try { Invoke-WebRequest -Uri 'http://127.0.0.1:5000/health' -TimeoutSec 5 -ErrorAction Stop | Out-Null; Write-Host '    OK: Backend server responding' } catch { Write-Host '    ERROR: Backend server not responding' }"
echo.

echo ========================================
echo ACCESS URLs:
echo ========================================
echo Diagnostic Tool: http://127.0.0.1:3000/diagnostic.html
echo Login Page:      http://127.0.0.1:3000/auth.html
echo API Health:      http://127.0.0.1:5000/health
echo.

echo ========================================
echo TROUBLESHOOTING:
echo ========================================
echo If you see errors above:
echo 1. Run start-servers.bat to start both servers
echo 2. Open the diagnostic tool URL above
echo 3. Run the full diagnostic test
echo 4. Check Windows Firewall settings
echo 5. Try using localhost instead of 127.0.0.1
echo.

pause
