# Quick script to check if both Waku servers are running

Write-Host "🔍 Checking Waku P2P Servers..." -ForegroundColor Cyan
Write-Host ""

$server1Running = $false
$server2Running = $false

# Check server 1 (port 4000)
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4000/status" -Method GET -TimeoutSec 2 -ErrorAction Stop
    $data = $response.Content | ConvertFrom-Json
    if ($data.wakuReady) {
        Write-Host "✅ Server 1 (port 4000): RUNNING and Waku is READY" -ForegroundColor Green
        $server1Running = $true
    } else {
        Write-Host "⚠️  Server 1 (port 4000): RUNNING but Waku is CONNECTING..." -ForegroundColor Yellow
        $server1Running = $true
    }
} catch {
    Write-Host "❌ Server 1 (port 4000): NOT RUNNING" -ForegroundColor Red
    Write-Host "   Start it with: cd backend; `$env:PORT=4000; node server.js" -ForegroundColor Gray
}

# Check server 2 (port 4001)
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4001/status" -Method GET -TimeoutSec 2 -ErrorAction Stop
    $data = $response.Content | ConvertFrom-Json
    if ($data.wakuReady) {
        Write-Host "✅ Server 2 (port 4001): RUNNING and Waku is READY" -ForegroundColor Green
        $server2Running = $true
    } else {
        Write-Host "⚠️  Server 2 (port 4001): RUNNING but Waku is CONNECTING..." -ForegroundColor Yellow
        $server2Running = $true
    }
} catch {
    Write-Host "❌ Server 2 (port 4001): NOT RUNNING" -ForegroundColor Red
    Write-Host "   Start it with: cd backend; `$env:PORT=4001; node server2.js" -ForegroundColor Gray
}

Write-Host ""
if ($server1Running -and $server2Running) {
    Write-Host "✅ Both servers are running!" -ForegroundColor Green
    Write-Host "📝 Next steps:" -ForegroundColor Cyan
    Write-Host "   1. Open Browser 1: http://localhost:4000" -ForegroundColor White
    Write-Host "   2. Open Browser 2: http://localhost:4001" -ForegroundColor White
    Write-Host "   3. Wait 20-30 seconds for nodes to discover each other" -ForegroundColor White
    Write-Host "   4. Send messages from both browsers!" -ForegroundColor White
} else {
    Write-Host "❌ You need BOTH servers running for P2P messaging!" -ForegroundColor Red
    Write-Host ""
    Write-Host "🚀 Quick start:" -ForegroundColor Cyan
    Write-Host "   Run: .\start-both.ps1" -ForegroundColor Yellow
    Write-Host "   Or manually start both servers in separate terminals" -ForegroundColor Gray
}

