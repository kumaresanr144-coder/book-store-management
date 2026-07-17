#!/usr/bin/env python3
"""
BookHaven Bookstore - Full Deployment Script
Uses paramiko for password-based SSH and SCP file transfers.

Server: 68.178.168.196 | User: ailearner | Password: rpsitaids#1
Deploy Path: /opt/acs-thavamani
Backend Port: 8053 | Frontend Port: 3053
Database: thavamani-db
"""

import os
import sys
import subprocess
import time

# ---- Configuration ----
SERVER_IP = "68.178.168.196"
SERVER_USER = "ailearner"
SERVER_PASS = "Rpsitaids#1"
SSH_PORT = 22
DEPLOY_PATH = "/opt/thavamani"
BACKEND_PORT = 8053
FRONTEND_PORT = 3053
DB_NAME = "thavamani-db"

ROOT_DIR = os.path.dirname(os.path.abspath(__file__))
BACKEND_DIR = os.path.join(ROOT_DIR, "backend")
FRONTEND_DIR = os.path.join(ROOT_DIR, "frontend")

try:
    import paramiko
except ImportError:
    print("Installing paramiko...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "paramiko", "-q"])
    import paramiko

try:
    from scp import SCPClient
except ImportError:
    print("Installing scp module...")
    subprocess.check_call([sys.executable, "-m", "pip", "install", "scp", "-q"])
    from scp import SCPClient


def run_local(cmd, cwd=None, capture=True):
    """Run a local command and return output."""
    print(f"  [LOCAL] {cmd}")
    if capture:
        result = subprocess.run(cmd, shell=True, cwd=cwd, capture_output=True, text=True)
        if result.returncode != 0:
            print(f"  ERROR: {result.stderr}")
        return result
    else:
        subprocess.run(cmd, shell=True, cwd=cwd)
        return None


def ssh_connect():
    """Establish SSH connection to server."""
    print(f"\n[CONNECT] Connecting to {SERVER_USER}@{SERVER_IP}:{SSH_PORT}...")
    client = paramiko.SSHClient()
    client.set_missing_host_key_policy(paramiko.AutoAddPolicy())
    client.connect(
        hostname=SERVER_IP,
        port=SSH_PORT,
        username=SERVER_USER,
        password=SERVER_PASS,
        timeout=20,
        look_for_keys=False,
        allow_agent=False,
    )
    print("  Connected successfully!")
    return client


def ssh_exec(ssh, cmd, sudo=False):
    """Execute a command on the remote server."""
    if sudo:
        cmd = f"echo '{SERVER_PASS}' | sudo -S {cmd}"
    print(f"  [REMOTE] {cmd[:120]}")
    stdin, stdout, stderr = ssh.exec_command(cmd, timeout=60)
    exit_code = stdout.channel.recv_exit_status()
    out = stdout.read().decode("utf-8", errors="replace")
    err = stderr.read().decode("utf-8", errors="replace")
    if exit_code != 0 and err.strip():
        print(f"  WARNING (exit {exit_code}): {err[:300]}")
    if out.strip():
        print(f"  > {out.strip()[:300]}")
    return exit_code, out, err


def build_frontend():
    """Build the React frontend locally."""
    print(f"\n[BUILD] Building frontend...")
    os.chdir(FRONTEND_DIR)

    # Copy production env
    src_env = os.path.join(FRONTEND_DIR, ".env.production")
    dst_env = os.path.join(FRONTEND_DIR, ".env")
    with open(src_env, "r") as f:
        content = f.read()
    with open(dst_env, "w") as f:
        f.write(content)

    # Install and build
    run_local("npm install", cwd=FRONTEND_DIR, capture=False)
    result = run_local("npm run build", cwd=FRONTEND_DIR)
    if result and result.returncode != 0:
        print("ERROR: Frontend build failed!")
        print(result.stderr)
        sys.exit(1)

    dist_path = os.path.join(FRONTEND_DIR, "dist")
    if not os.path.exists(dist_path):
        print("ERROR: dist/ directory not found after build!")
        sys.exit(1)

    print("  Frontend built successfully!")


def upload_files(client):
    """SCP all files to the server."""
    print(f"\n[UPLOAD] Uploading files to {DEPLOY_PATH}...")
    scp = SCPClient(client.get_transport())

    # Create directory structure
    ssh_exec(client, f"mkdir -p {DEPLOY_PATH}/backend {DEPLOY_PATH}/frontend")

    # Upload backend files
    print("  Uploading backend app/...")
    scp.put(os.path.join(BACKEND_DIR, "app"), f"{DEPLOY_PATH}/backend/", recursive=True)
    print("  Uploading backend requirements.txt...")
    scp.put(os.path.join(BACKEND_DIR, "requirements.txt"), f"{DEPLOY_PATH}/backend/")
    print("  Uploading backend seed.py...")
    scp.put(os.path.join(BACKEND_DIR, "seed.py"), f"{DEPLOY_PATH}/backend/")
    print("  Uploading backend .env...")
    scp.put(os.path.join(BACKEND_DIR, ".env.production"), f"{DEPLOY_PATH}/backend/.env")

    # Upload frontend dist
    print("  Uploading frontend dist/...")
    scp.put(os.path.join(FRONTEND_DIR, "dist"), f"{DEPLOY_PATH}/frontend/", recursive=True)

    # Upload remote deploy script
    print("  Uploading deploy script...")
    remote_script = create_remote_script()
    import tempfile
    with tempfile.NamedTemporaryFile(mode='w', suffix='.sh', delete=False, encoding='utf-8') as f:
        f.write(remote_script)
        temp_script = f.name
    scp.put(temp_script, f"{DEPLOY_PATH}/deploy.sh")
    os.unlink(temp_script)

    scp.close()
    print("  All files uploaded!")


def create_remote_script():
    """Generate the remote server setup script."""
    return f"""#!/bin/bash
set -e
echo "=============================================="
echo " BookHaven - Server Setup"
echo "=============================================="

DEPLOY_DIR="{DEPLOY_PATH}"
BACKEND_DIR="$DEPLOY_DIR/backend"
FRONTEND_DIR="$DEPLOY_DIR/frontend"
BACKEND_PORT={BACKEND_PORT}
FRONTEND_PORT={FRONTEND_PORT}

# ---- Install Python venv & deps ----
echo "[1/4] Setting up Python virtual environment..."
cd "$BACKEND_DIR"
python3 -m venv venv
source venv/bin/activate
pip install --upgrade pip --quiet 2>/dev/null || true
pip install -r requirements.txt --quiet
deactivate

# ---- Seed database ----
echo "[2/4] Seeding database (DB: {DB_NAME})..."
cd "$BACKEND_DIR"
source venv/bin/activate
python seed.py
deactivate

# ---- Create systemd services ----
echo "[3/4] Creating systemd services..."

sudo tee /etc/systemd/system/bookhaven-backend.service > /dev/null << 'SERVICE'
[Unit]
Description=BookHaven Backend API (FastAPI)
After=network.target postgresql.service
Wants=postgresql.service

[Service]
Type=simple
User=root
WorkingDirectory={DEPLOY_PATH}/backend
Environment="PATH={DEPLOY_PATH}/backend/venv/bin"
ExecStart={DEPLOY_PATH}/backend/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port {BACKEND_PORT}
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
SERVICE

sudo tee /etc/systemd/system/bookhaven-frontend.service > /dev/null << 'SERVICE2'
[Unit]
Description=BookHaven Frontend (React SPA)
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory={DEPLOY_PATH}/frontend
ExecStart=/usr/bin/python3 -m http.server {FRONTEND_PORT} --directory {DEPLOY_PATH}/frontend/dist
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
SERVICE2

# ---- Start services ----
echo "[4/4] Starting services..."
sudo systemctl daemon-reload
sudo systemctl enable bookhaven-backend.service
sudo systemctl enable bookhaven-frontend.service
sudo systemctl restart bookhaven-backend.service
sudo systemctl restart bookhaven-frontend.service

echo ""
echo "=============================================="
echo " Deployment Complete!"
echo "=============================================="
echo " Backend:  http://{SERVER_IP}:{BACKEND_PORT}"
echo " API Docs: http://{SERVER_IP}:{BACKEND_PORT}/docs"
echo " Frontend: http://{SERVER_IP}:{FRONTEND_PORT}"
echo "=============================================="

sleep 3
echo ""
echo "=== Health Check ==="
curl -s "http://localhost:{BACKEND_PORT}/" && echo "" || echo "Backend may still be starting..."
curl -s -o /dev/null -w "Frontend HTTP status: %{{http_code}}\\n" "http://localhost:{FRONTEND_PORT}/" || echo "Frontend may still be starting..."
"""


def deploy():
    """Main deployment workflow."""
    print("=" * 60)
    print("  BookHaven Bookstore - Deployment Pipeline")
    print("=" * 60)
    print(f"  Server:    {SERVER_IP}:{SSH_PORT}")
    print(f"  Deploy to: {DEPLOY_PATH}")
    print(f"  Backend:   port {BACKEND_PORT}")
    print(f"  Frontend:  port {FRONTEND_PORT}")
    print(f"  Database:  {DB_NAME}")
    print("=" * 60)

    # Step 1: Build frontend
    build_frontend()

    # Step 2: SSH connect
    ssh = ssh_connect()

    try:
        # Step 3: Upload all files
        upload_files(ssh)

        # Step 4: Execute remote deployment script
        print(f"\n[DEPLOY] Running remote setup script...")
        ssh_exec(ssh, f"chmod +x {DEPLOY_PATH}/deploy.sh && sudo bash {DEPLOY_PATH}/deploy.sh", sudo=False)

    finally:
        ssh.close()

    # Step 5: Verify
    print(f"\n[VERIFY] Checking deployed services...")
    time.sleep(3)

    import urllib.request
    for name, port in [("Backend", BACKEND_PORT), ("Frontend", FRONTEND_PORT)]:
        try:
            url = f"http://{SERVER_IP}:{port}/"
            req = urllib.request.Request(url)
            resp = urllib.request.urlopen(req, timeout=8)
            print(f"  {name}: OK (HTTP {resp.getcode()}) - http://{SERVER_IP}:{port}/")
        except Exception as e:
            print(f"  {name}: Not reachable yet ({e}) - http://{SERVER_IP}:{port}/")

    print()
    print("=" * 60)
    print("  DEPLOYMENT FINISHED")
    print("=" * 60)
    print(f"  Backend:  http://{SERVER_IP}:{BACKEND_PORT}")
    print(f"  API Docs: http://{SERVER_IP}:{BACKEND_PORT}/docs")
    print(f"  Frontend: http://{SERVER_IP}:{FRONTEND_PORT}")
    print("=" * 60)


if __name__ == "__main__":
    deploy()
