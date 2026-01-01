# PowerShell script to start both Waku nodes for P2P testing

Write-Host "🚀 Starting Waku P2P Messaging Servers..." -ForegroundColor Green
Write-Host ""
Write-Host "Starting Server 1 on port 4000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; `$env:PORT=4000; node server.js"

Start-Sleep -Seconds 2

Write-Host "Starting Server 2 on port 4001..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot'; `$env:PORT=4001; node server2.js"

Write-Host ""
Write-Host "✅ Both servers are starting!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next steps:" -ForegroundColor Cyan
Write-Host "   1. Wait 20-30 seconds for Waku nodes to connect" -ForegroundColor White
Write-Host "   2. Open Browser 1: http://localhost:4000" -ForegroundColor White
Write-Host "   3. Open Browser 2: http://localhost:4001" -ForegroundColor White
Write-Host "   4. Send messages from both browsers to test P2P!" -ForegroundColor White
Write-Host ""
Write-Host "Press any key to exit this window (servers will keep running)..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")

