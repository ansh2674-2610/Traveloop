# TravelLoop Startup Script

# 1. Set Node.js Path
$nodeDir = "C:\nodejs\node-v20.18.1-win-x64"
$env:Path = "$nodeDir;" + $env:Path

Write-Host "--- TravelLoop Setup ---" -ForegroundColor Cyan

# 2. Check if server dependencies are installed
if (-not (Test-Path "server/node_modules")) {
    Write-Host "Installing server dependencies..."
    cd server
    npm install
    cd ..
}

# 3. Check if client dependencies are installed
if (-not (Test-Path "client/node_modules")) {
    Write-Host "Installing client dependencies..."
    cd client
    npm install
    cd ..
}

Write-Host "`n[IMPORTANT] Ensure PostgreSQL is running and database 'travelloop' exists." -ForegroundColor Yellow
Write-Host "Check server/.env for database credentials.`n"

# 4. Start Server and Client in separate windows
Write-Host "Starting Server..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:Path='$nodeDir;' + `$env:Path; cd server; npm start"

Write-Host "Starting Client..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:Path='$nodeDir;' + `$env:Path; cd client; npm start"

Write-Host "`nApplication should be opening in your browser soon." -ForegroundColor Cyan
Write-Host "Server: http://localhost:5000"
Write-Host "Client: http://localhost:3000"
