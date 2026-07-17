#!/bin/bash
# =============================================================================
# BookHaven Bookstore - Production Deployment Script
# Server: 68.168.178.196 | Path: /opt/acs-thavamani
# Backend Port: 8053 | Frontend Port: 3053
# =============================================================================

set -e

DEPLOY_DIR="/opt/acs-thavamani"
BACKEND_DIR="$DEPLOY_DIR/backend"
FRONTEND_DIR="$DEPLOY_DIR/frontend"
BACKEND_PORT=8053
FRONTEND_PORT=3053

echo "============================================"
echo " BookHaven Bookstore Deployment"
echo "============================================"

# ---- 1. Create directory structure ----
echo "[1/7] Creating directory structure..."
mkdir -p "$BACKEND_DIR" "$FRONTEND_DIR"

# ---- 2. Deploy Backend ----
echo "[2/7] Deploying backend to $BACKEND_DIR..."
cp -r ./backend/app "$BACKEND_DIR/"
cp ./backend/requirements.txt "$BACKEND_DIR/"
cp ./backend/seed.py "$BACKEND_DIR/"
cp ./backend/.env.production "$BACKEND_DIR/.env"

# ---- 3. Install Python dependencies ----
echo "[3/7] Installing Python dependencies..."
cd "$BACKEND_DIR"
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
deactivate

# ---- 4. Seed database ----
echo "[4/7] Seeding database..."
source venv/bin/activate
python seed.py
deactivate

# ---- 5. Build Frontend ----
echo "[5/7] Building frontend..."
cd "$DEPLOY_DIR/../frontend-build" 2>/dev/null || cd "$OLDPWD"
# Frontend is built locally and scp'd. If building on server:
if [ -f "./frontend/package.json" ]; then
    cd ./frontend
    npm install
    npm run build
fi

# ---- 6. Create systemd service for Backend ----
echo "[6/7] Creating backend systemd service..."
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

# ---- 7. Create systemd service for Frontend ----
echo "[7/7] Creating frontend systemd service..."
# Using Python http.server for static files (simple approach)
# Alternative: use serve (npm) or nginx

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

# ---- Reload systemd and start services ----
systemctl daemon-reload
systemctl enable bookhaven-backend.service
systemctl enable bookhaven-frontend.service
systemctl restart bookhaven-backend.service
systemctl restart bookhaven-frontend.service

echo ""
echo "============================================"
echo " Deployment Complete!"
echo "============================================"
echo " Backend:  http://68.168.178.196:$BACKEND_PORT"
echo " API Docs: http://68.168.178.196:$BACKEND_PORT/docs"
echo " Frontend: http://68.168.178.196:$FRONTEND_PORT"
echo "============================================"

# ---- Health check ----
sleep 3
echo ""
echo "Health check..."
curl -s "http://localhost:$BACKEND_PORT/" || echo "Backend not responding yet (may need a moment)"
curl -s -o /dev/null -w "Frontend HTTP status: %{http_code}\n" "http://localhost:$FRONTEND_PORT/" || echo "Frontend not responding yet"
