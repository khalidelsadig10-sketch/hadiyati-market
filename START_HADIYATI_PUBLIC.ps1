$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$Backend = Join-Path $Root "backend"
$EnvFile = Join-Path $Backend ".env"
$EnvExample = Join-Path $Backend ".env.quick-tunnel.example"
$VenvPython = Join-Path $Backend ".venv\Scripts\python.exe"
$ToolsDir = Join-Path $Root ".tools"
$Cloudflared = Join-Path $ToolsDir "cloudflared.exe"
$LogDir = Join-Path $Root ".run-logs"
New-Item -ItemType Directory -Force -Path $LogDir | Out-Null
$ApiOut = Join-Path $LogDir "api-out.log"
$ApiErr = Join-Path $LogDir "api-err.log"
$TunnelOut = Join-Path $LogDir "tunnel-out.log"
$TunnelErr = Join-Path $LogDir "tunnel-err.log"
$ApiProcess = $null
$TunnelProcess = $null

try {
    Write-Host ""
    Write-Host "Hadiyati Market - Free public test link" -ForegroundColor Cyan
    Write-Host "Keep this computer ON and connected while the link is in use."
    Write-Host ""
    if (-not (Test-Path $Backend)) { throw "Backend folder not found: $Backend" }
    if (-not (Get-Command python -ErrorAction SilentlyContinue)) { throw "Python 3.11+ was not found. Install Python, then run again." }
    if (-not (Test-Path $VenvPython)) {
        Write-Host "[1/5] Creating Python environment..."
        python -m venv (Join-Path $Backend ".venv")
    }
    Write-Host "[2/5] Installing backend dependencies..."
    & $VenvPython -m pip install --disable-pip-version-check -r (Join-Path $Backend "requirements.txt")
    if ($LASTEXITCODE -ne 0) { throw "Could not install Python dependencies." }
    if (-not (Test-Path $EnvFile)) {
        Copy-Item $EnvExample $EnvFile
        Write-Host "A private backend/.env file was created. Enter TiDB and admin settings in Notepad."
        Start-Process notepad.exe -ArgumentList "`"$EnvFile`"" -Wait
    }
    $EnvText = Get-Content -Raw -Path $EnvFile
    foreach ($Key in @("DATABASE_URL","DB_SSL","AUTO_INIT_DB","SECRET_KEY","SUPERADMIN_EMAIL","SUPERADMIN_PASSWORD")) {
        if ($EnvText -notmatch ("(?m)^\s*" + $Key + "\s*=")) { throw "Missing $Key in backend/.env." }
    }
    if ($EnvText -match "(?m)^\s*AUTO_INIT_DB\s*=\s*true\s*$") {
        Write-Host "WARNING: AUTO_INIT_DB=true can create tables and insert starter records." -ForegroundColor Yellow
        $Answer = Read-Host "Continue only if you confirmed the selected TiDB database is empty (yes/no)"
        if ($Answer -ne "yes") { throw "Stopped safely. Set AUTO_INIT_DB=false and run again." }
    }
    if (-not (Test-Path $Cloudflared)) {
        Write-Host "[3/5] Downloading Cloudflare Tunnel official Windows build..."
        New-Item -ItemType Directory -Force -Path $ToolsDir | Out-Null
        Invoke-WebRequest -Uri "https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-windows-amd64.exe" -OutFile $Cloudflared
    }
    Write-Host "[4/5] Starting FastAPI..."
    Remove-Item $ApiOut,$ApiErr -ErrorAction SilentlyContinue
    $ApiProcess = Start-Process -FilePath $VenvPython -ArgumentList @("-m","uvicorn","host:app","--host","127.0.0.1","--port","8000") -WorkingDirectory $Backend -PassThru -RedirectStandardOutput $ApiOut -RedirectStandardError $ApiErr
    $Ready = $false
    for ($i=0; $i -lt 45; $i++) {
        Start-Sleep -Seconds 1
        if ($ApiProcess.HasExited) { break }
        try { $Health = Invoke-RestMethod -Uri "http://127.0.0.1:8000/health" -TimeoutSec 2; if ($Health.status -eq "ok") { $Ready = $true; break } } catch {}
    }
    if (-not $Ready) {
        Write-Host "Backend did not become ready. Recent logs:" -ForegroundColor Red
        if (Test-Path $ApiErr) { Get-Content $ApiErr -Tail 50 }
        if (Test-Path $ApiOut) { Get-Content $ApiOut -Tail 30 }
        throw "Backend start failed. Check TiDB connection and backend/.env."
    }
    if (-not $Health.database_connected) { throw "API started, but TiDB is not connected. Check host, port, username, password, database name and IP access." }
    if (-not $Health.database_schema_ready) { Write-Host "WARNING: TiDB is reachable, but the app schema is not ready. Do not enable AUTO_INIT_DB before inspecting existing tables." -ForegroundColor Yellow }
    Write-Host "[5/5] Starting Cloudflare Quick Tunnel..."
    Remove-Item $TunnelOut,$TunnelErr -ErrorAction SilentlyContinue
    $TunnelProcess = Start-Process -FilePath $Cloudflared -ArgumentList @("tunnel","--url","http://127.0.0.1:8000","--no-autoupdate") -PassThru -RedirectStandardOutput $TunnelOut -RedirectStandardError $TunnelErr
    $PublicUrl = $null
    for ($i=0; $i -lt 60; $i++) {
        Start-Sleep -Seconds 1
        if ($TunnelProcess.HasExited) { break }
        $TunnelText = ""
        if (Test-Path $TunnelOut) { $TunnelText += Get-Content -Raw $TunnelOut }
        if (Test-Path $TunnelErr) { $TunnelText += Get-Content -Raw $TunnelErr }
        $Match = [regex]::Match($TunnelText, "https://[a-z0-9-]+\.trycloudflare\.com")
        if ($Match.Success) { $PublicUrl = $Match.Value; break }
    }
    if (-not $PublicUrl) {
        if (Test-Path $TunnelErr) { Get-Content $TunnelErr -Tail 60 }
        throw "Cloudflare did not return a public URL. Check Internet and try again."
    }
    Write-Host ""
    Write-Host "YOUR HADIYATI TEST WEBSITE:" -ForegroundColor Green
    Write-Host $PublicUrl -ForegroundColor Cyan
    Write-Host "API health: $PublicUrl/health"
    Write-Host "API docs:   $PublicUrl/docs"
    if ($Health.database_schema_ready) { Write-Host "Database schema check: READY" -ForegroundColor Green } else { Write-Host "Database schema check: NOT READY - inspect TiDB before login." -ForegroundColor Yellow }
    Write-Host "Keep this window open. Press Ctrl+C here to stop the public link."
    Start-Process $PublicUrl
    while (-not $TunnelProcess.HasExited -and -not $ApiProcess.HasExited) { Start-Sleep -Seconds 2 }
}
catch { Write-Host ""; Write-Host $_.Exception.Message -ForegroundColor Red }
finally {
    if ($TunnelProcess -and -not $TunnelProcess.HasExited) { Stop-Process -Id $TunnelProcess.Id -Force -ErrorAction SilentlyContinue }
    if ($ApiProcess -and -not $ApiProcess.HasExited) { Stop-Process -Id $ApiProcess.Id -Force -ErrorAction SilentlyContinue }
    Write-Host ""
    Write-Host "Hadiyati local services stopped."
    Read-Host "Press Enter to close"
}