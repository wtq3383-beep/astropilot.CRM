#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/astropilot"
APP_NAME="astropilot"

echo "[1/8] Checking Node.js"
node -v
npm -v

echo "[2/8] Installing PM2 if needed"
if ! command -v pm2 >/dev/null 2>&1; then
  npm install -g pm2
fi

echo "[3/8] Preparing app directory"
mkdir -p "$APP_DIR"

echo "[4/8] Sync your project into $APP_DIR before continuing"
echo "Expected next steps:"
echo "  cd $APP_DIR"
echo "  npm install"
echo "  cp deploy/.env.production.example .env.local"
echo "  edit .env.local and set OPENAI_API_KEY"
echo "  npm run build"
echo "  pm2 start ecosystem.config.cjs"
echo "  pm2 save"
echo "  pm2 startup"

echo "[5/8] Checking nginx"
if ! command -v nginx >/dev/null 2>&1; then
  echo "nginx is not installed. Install it first with your package manager."
  exit 1
fi

echo "[6/8] Suggested nginx config path"
echo "  /etc/nginx/conf.d/astropilot.cn.conf"

echo "[7/8] Health check commands"
echo "  curl http://127.0.0.1:3000/api/health"
echo "  curl https://astropilot.cn/api/health"

echo "[8/8] Done"
