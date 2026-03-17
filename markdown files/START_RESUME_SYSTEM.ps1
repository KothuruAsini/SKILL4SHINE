# Resume Builder & SkillHire - Dual Server Launcher
# This script opens 2 terminals to run both apps simultaneously

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  RESUME BUILDER SETUP" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Check if resume folder exists
if (!(Test-Path "d:\Interview\resume")) {
    Write-Host "❌ Resume folder not found at d:\Interview\resume" -ForegroundColor Red
    Write-Host "Please verify the path and try again." -ForegroundColor Yellow
    pause
    exit
}

# Check if skillhire-project folder exists
if (!(Test-Path "d:\Interview\frontend\skillhire-project")) {
    Write-Host "❌ SkillHire project not found at d:\Interview\frontend\skillhire-project" -ForegroundColor Red
    Write-Host "Please verify the path and try again." -ForegroundColor Yellow
    pause
    exit
}

Write-Host "✅ Both folders found!" -ForegroundColor Green
Write-Host ""

# Ask if user wants to install dependencies
Write-Host "Do you want to install dependencies first? (Recommended for first run)" -ForegroundColor Yellow
Write-Host "1. Yes - Install npm packages (takes 2-3 minutes)" -ForegroundColor White
Write-Host "2. No - Skip and run servers directly" -ForegroundColor White
Write-Host ""
$choice = Read-Host "Enter choice (1 or 2)"

if ($choice -eq "1") {
    Write-Host ""
    Write-Host "📦 Installing dependencies for Resume Builder..." -ForegroundColor Cyan
    Set-Location "d:\Interview\resume"
    npm install
    
    Write-Host ""
    Write-Host "📦 Installing dependencies for SkillHire..." -ForegroundColor Cyan
    Set-Location "d:\Interview\frontend\skillhire-project"
    npm install
    
    Write-Host ""
    Write-Host "✅ Dependencies installed!" -ForegroundColor Green
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  STARTING SERVERS" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Start Resume Builder in new terminal
Write-Host "🚀 Starting Resume Builder (Port 3000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'd:\Interview\resume'; Write-Host 'RESUME BUILDER - Port 3000' -ForegroundColor Cyan; npm run dev"

Start-Sleep -Seconds 2

# Start SkillHire in new terminal
Write-Host "🚀 Starting SkillHire App (Port 5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'd:\Interview\frontend\skillhire-project'; Write-Host 'SKILLHIRE MAIN APP - Port 5173' -ForegroundColor Green; npm run dev"

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "  SERVERS STARTING!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Two new PowerShell windows have opened:" -ForegroundColor White
Write-Host "  1️⃣  Resume Builder → http://localhost:3000" -ForegroundColor Cyan
Write-Host "  2️⃣  SkillHire App → http://localhost:5173" -ForegroundColor Green
Write-Host ""
Write-Host "⏳ Waiting 10 seconds for servers to start..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host ""
Write-Host "=====================================" -ForegroundColor Magenta
Write-Host "  READY TO USE!" -ForegroundColor Magenta
Write-Host "=====================================" -ForegroundColor Magenta
Write-Host ""
Write-Host "✅ Both servers should be running now!" -ForegroundColor Green
Write-Host ""
Write-Host "📝 Next Steps:" -ForegroundColor Yellow
Write-Host "  1. Open browser: http://localhost:5173" -ForegroundColor White
Write-Host "  2. Login to your account" -ForegroundColor White
Write-Host "  3. Click 'Resume & Cover Letter' in sidebar" -ForegroundColor White
Write-Host "  4. Click 'Launch Builder' button" -ForegroundColor White
Write-Host "  5. Resume builder opens in new tab! 🎉" -ForegroundColor White
Write-Host ""
Write-Host "💡 Tips:" -ForegroundColor Cyan
Write-Host "  • Keep both PowerShell windows open while using the apps" -ForegroundColor Gray
Write-Host "  • Press Ctrl+C in either window to stop that server" -ForegroundColor Gray
Write-Host "  • If port in use, close other apps and restart" -ForegroundColor Gray
Write-Host ""
Write-Host "📚 For troubleshooting, see: RESUME_SETUP_AND_RUN.md" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press any key to open browser..." -ForegroundColor Yellow
pause

# Open browser to main app
Start-Process "http://localhost:5173"

Write-Host ""
Write-Host "✅ Browser opened! Happy building! 🚀" -ForegroundColor Green
Write-Host ""
Write-Host "This window can be closed safely." -ForegroundColor Gray
Write-Host ""
