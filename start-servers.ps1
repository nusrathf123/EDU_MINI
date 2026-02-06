Write-Host "Starting EduMini Server (Unified on Port 5000)..." -ForegroundColor Green
Write-Host ""

# Start unified server
Write-Host "Starting Unified Server (Port 5000 - Frontend + Backend)..." -ForegroundColor Yellow
Start-Process -FilePath "cmd" -ArgumentList "/k cd backend && node server.js" -NoNewWindow

Write-Host ""
Write-Host "Server started!" -ForegroundColor Green
Write-Host ""
Write-Host "Access the application at:" -ForegroundColor Cyan
Write-Host "Home:      http://127.0.0.1:5000/" -ForegroundColor White
Write-Host "Login:     http://127.0.0.1:5000/auth.html" -ForegroundColor White
Write-Host "Dashboard: http://127.0.0.1:5000/dashboard.html" -ForegroundColor White
Write-Host "API Health: http://127.0.0.1:5000/health" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C to stop the server..." -ForegroundColor Gray

# Keep script running
try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} catch {
    Write-Host "Stopping server..." -ForegroundColor Red
    Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
}
