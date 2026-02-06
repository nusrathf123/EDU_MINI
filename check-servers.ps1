Write-Host "🔍 EduMini Server Diagnostic" -ForegroundColor Cyan
Write-Host "=================================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js processes
Write-Host "1. Checking Node.js processes..." -ForegroundColor Yellow
$nodeProcesses = Get-Process -Name "node" -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    Write-Host "   ✅ Found $($nodeProcesses.Count) Node.js process(es)" -ForegroundColor Green
    foreach ($process in $nodeProcesses) {
        Write-Host "      PID: $($process.Id), CPU: $($process.CPU.ToString("F2"))s" -ForegroundColor Gray
    }
} else {
    Write-Host "   ❌ No Node.js processes found" -ForegroundColor Red
}
Write-Host ""

# Check port bindings
Write-Host "2. Checking port bindings..." -ForegroundColor Yellow
$ports = @(3000, 5000)
foreach ($port in $ports) {
    $connections = netstat -ano | Select-String ":$port\s"
    if ($connections) {
        Write-Host "   ✅ Port $port is LISTENING" -ForegroundColor Green
        $pid = ($connections -split '\s+')[-1]
        Write-Host "      Process ID: $pid" -ForegroundColor Gray
    } else {
        Write-Host "   ❌ Port $port is NOT listening" -ForegroundColor Red
    }
}
Write-Host ""

# Test HTTP connectivity
Write-Host "3. Testing HTTP connectivity..." -ForegroundColor Yellow

# Test frontend
try {
    $response = Invoke-WebRequest -Uri "http://127.0.0.1:3000/" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✅ Frontend (3000): $($response.StatusCode) - OK" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Frontend (3000): Connection failed - $($_.Exception.Message)" -ForegroundColor Red
}

# Test backend
try {
    $response = Invoke-WebRequest -Uri "http://127.0.0.1:5000/health" -Method GET -TimeoutSec 5 -ErrorAction Stop
    Write-Host "   ✅ Backend (5000): $($response.StatusCode) - OK" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Backend (5000): Connection failed - $($_.Exception.Message)" -ForegroundColor Red
}
Write-Host ""

# Provide instructions
Write-Host "4. Access URLs:" -ForegroundColor Yellow
Write-Host "   🔗 Diagnostic Tool: http://127.0.0.1:3000/diagnostic.html" -ForegroundColor White
Write-Host "   🔗 Login Page:      http://127.0.0.1:3000/auth.html" -ForegroundColor White
Write-Host "   🔗 API Health:      http://127.0.0.1:5000/health" -ForegroundColor White
Write-Host ""

# Check if servers need to be started
$shouldStartServers = $false
if (-not $nodeProcesses -or $nodeProcesses.Count -lt 2) {
    $shouldStartServers = $true
}

if ($shouldStartServers) {
    Write-Host "⚠️  Servers may not be running properly." -ForegroundColor Yellow
    Write-Host "   Run: .\start-servers.ps1" -ForegroundColor White
    Write-Host ""
}

Write-Host "💡 If you still get network errors:" -ForegroundColor Cyan
Write-Host "   1. Open http://127.0.0.1:3000/diagnostic.html" -ForegroundColor White
Write-Host "   2. Run the full diagnostic" -ForegroundColor White
Write-Host "   3. Check firewall/antivirus settings" -ForegroundColor White
Write-Host ""

Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
