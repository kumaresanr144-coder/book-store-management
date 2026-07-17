# =============================================================================
# BookHaven Bookstore - Windows Deployment Script
# Deploys to: 68.168.178.196 | Path: /opt/acs-thavamani
# Backend Port: 8053 | Frontend Port: 3053
# =============================================================================

param(
    [string]$ServerIp = "68.168.178.196",
    [string]$Username = "ailearner",
    [int]$SshPort = 22,
    [int]$BackendPort = 8053,
    [int]$FrontendPort = 3053,
    [string]$DeployPath = "/opt/acs-thavamani",
    [string]$DbName = "thavamani-db"
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "============================================" -ForegroundColor Cyan
Write-Host " BookHaven Bookstore - Deployment" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# ---- 1. Build Frontend ----
Write-Host "[1/6] Building frontend..." -ForegroundColor Yellow
Push-Location "$RootDir\frontend"

# Copy production env for build
Copy-Item -Path ".env.production" -Destination ".env" -Force

Write-Host "  Installing npm dependencies..." -ForegroundColor Gray
npm install

Write-Host "  Running vite build..." -ForegroundColor Gray
npm run build

Pop-Location
Write-Host "  Frontend build complete." -ForegroundColor Green

# ---- 2. Prepare backend .env ----
Write-Host "[2/6] Preparing backend production config..." -ForegroundColor Yellow
Copy-Item -Path "$RootDir\backend\.env.production" -Destination "$RootDir\backend\.env" -Force
Write-Host "  Backend .env ready." -ForegroundColor Green

# ---- 3. Create server-side deploy script ----
Write-Host "[3/6] Creating remote deploy script..." -ForegroundColor Yellow
$RemoteScript = @'
#!/bin/bash
set -e
DEPLOY_DIR="/opt/acs-thavamani"
BACKEND_DIR="$DEPLOY_DIR/backend"
FRONTEND_DIR="$DEPLOY_DIR/frontend"
BACKEND_PORT=8053
FRONTEND_PORT=3053

echo "=== Setting up directories ==="
mkdir -p "$BACKEND_DIR" "$FRONTEND_DIR"

echo "=== Installing Python dependencies ==="
cd "$BACKEND_DIR"
python3 -m venv venv 2>/dev/null || python3 -m venv venv --without-pip
source venv/bin/activate
pip install --upgrade pip --quiet
pip install -r requirements.txt --quiet
deactivate

echo "=== Seeding database ==="
source venv/bin/activate
python seed.py
deactivate

echo "=== Creating systemd services ==="

cat > /etc/systemd/system/bookhaven-backend.service << EOF
[Unit]
Description=BookHaven Backend API (FastAPI)
After=network.target postgresql.service
Wants=postgresql.service

[Service]
Type=simple
User=root
WorkingDirectory=$BACKEND_DIR
Environment="PATH=$BACKEND_DIR/venv/bin"
ExecStart=$BACKEND_DIR/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port $BACKEND_PORT
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

cat > /etc/systemd/system/bookhaven-frontend.service << EOF
[Unit]
Description=BookHaven Frontend (React SPA)
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=$FRONTEND_DIR
ExecStart=/usr/bin/python3 -m http.server $FRONTEND_PORT --directory $FRONTEND_DIR/dist
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable bookhaven-backend.service
systemctl enable bookhaven-frontend.service
systemctl restart bookhaven-backend.service
systemctl restart bookhaven-frontend.service

echo ""
echo "=== Deployment Complete ==="
echo "Backend:  http://68.168.178.196:$BACKEND_PORT"
echo "API Docs: http://68.168.178.196:$BACKEND_PORT/docs"
echo "Frontend: http://68.168.178.196:$FRONTEND_PORT"

sleep 2
echo ""
echo "=== Health Check ==="
curl -s "http://localhost:$BACKEND_PORT/" || echo "Backend starting..."
curl -s -o /dev/null -w "Frontend HTTP: %{http_code}\n" "http://localhost:$FRONTEND_PORT/" || echo "Frontend starting..."
'@

$RemoteScript | Set-Content -Path "$RootDir\remote-deploy.sh" -Encoding ASCII
Write-Host "  Remote script created." -ForegroundColor Green

# ---- 4. Upload files via SCP ----
Write-Host "[4/6] Uploading files to server..." -ForegroundColor Yellow
Write-Host "  Uploading backend..." -ForegroundColor Gray
scp -P $SshPort -o StrictHostKeyChecking=no -r "$RootDir\backend\app" "$RootDir\backend\requirements.txt" "$RootDir\backend\seed.py" "$RootDir\backend\.env" "${Username}@${ServerIp}:${DeployPath}/backend/" 

Write-Host "  Uploading frontend dist..." -ForegroundColor Gray
scp -P $SshPort -o StrictHostKeyChecking=no -r "$RootDir\frontend\dist" "${Username}@${ServerIp}:${DeployPath}/frontend/dist"

Write-Host "  Uploading deploy script..." -ForegroundColor Gray
scp -P $SshPort -o StrictHostKeyChecking=no "$RootDir\remote-deploy.sh" "${Username}@${ServerIp}:${DeployPath}/deploy.sh"

Write-Host "  Upload complete." -ForegroundColor Green

# ---- 5. Execute remote deploy script ----
Write-Host "[5/6] Executing remote deployment..." -ForegroundColor Yellow
ssh -p $SshPort -o StrictHostKeyChecking=no "${Username}@${ServerIp}" "chmod +x ${DeployPath}/deploy.sh && bash ${DeployPath}/deploy.sh"

# ---- 6. Verify ----
Write-Host ""
Write-Host "[6/6] Verifying deployment..." -ForegroundColor Yellow
try {
    $response = Invoke-WebRequest -Uri "http://${ServerIp}:${BackendPort}/" -TimeoutSec 5 -UseBasicParsing
    Write-Host "  Backend OK: $($response.Content)" -ForegroundColor Green
} catch {
    Write-Host "  Backend check: $_" -ForegroundColor Red
}
try {
    $response = Invoke-WebRequest -Uri "http://${ServerIp}:${FrontendPort}/" -TimeoutSec 5 -UseBasicParsing
    Write-Host "  Frontend OK: HTTP $($response.StatusCode)" -ForegroundColor Green
} catch {
    Write-Host "  Frontend check: $_" -ForegroundColor Red
}

# Cleanup
Remove-Item -Path "$RootDir\remote-deploy.sh" -Force -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host " Deployment Finished!" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host " Backend:  http://${ServerIp}:${BackendPort}" -ForegroundColor Green
Write-Host " API Docs: http://${ServerIp}:${BackendPort}/docs" -ForegroundColor Green
Write-Host " Frontend: http://${ServerIp}:${FrontendPort}" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Cyan
