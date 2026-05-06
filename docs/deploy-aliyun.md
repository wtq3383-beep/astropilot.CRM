# Deploy To Alibaba Cloud

This project can run well on an Alibaba Cloud ECS server with `astropilot.cn` behind Nginx.

## Recommended architecture

- Nginx listens on `80/443`
- The Node app listens on `127.0.0.1:3000`
- PM2 keeps the Node process alive
- SSL is terminated at Nginx

## 1. Server prerequisites

Install:

- Node.js 20+
- npm
- Nginx
- PM2

Example:

```bash
npm install -g pm2
```

## 2. Upload project

Deploy the project to a directory such as:

```bash
/var/www/astropilot
```

Then install dependencies:

```bash
cd /var/www/astropilot
npm install
```

## 3. Create production env

Create `.env.local` in the project root:

```env
NODE_ENV=production
HOST=127.0.0.1
PORT=3000
APP_URL=https://astropilot.cn
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-5
```

You can start from:

```bash
cp deploy/.env.production.example .env.local
```

Notes:

- `HOST=127.0.0.1` keeps the app reachable only through Nginx.
- `APP_URL` should use your real public domain.

## 4. Build frontend

```bash
cd /var/www/astropilot
npm run build
```

## 5. Start with PM2

Using the included PM2 config:

```bash
cd /var/www/astropilot
pm2 start ecosystem.config.cjs
pm2 save
pm2 startup
```

Useful PM2 commands:

```bash
pm2 status
pm2 logs astropilot
pm2 restart astropilot
pm2 stop astropilot
```

## 6. Nginx config

Create `/etc/nginx/conf.d/astropilot.cn.conf`:

```nginx
server {
    listen 80;
    server_name astropilot.cn www.astropilot.cn;

    client_max_body_size 20m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

You can start from:

```bash
cp deploy/nginx.astropilot.cn.conf /etc/nginx/conf.d/astropilot.cn.conf
```

Test and reload:

```bash
nginx -t
systemctl reload nginx
```

## 7. Enable HTTPS

After DNS points to the ECS public IP, issue a certificate with your preferred tool.

Once SSL is ready, update Nginx to redirect HTTP to HTTPS and serve the certificate.

Typical final layout:

```nginx
server {
    listen 80;
    server_name astropilot.cn www.astropilot.cn;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    server_name astropilot.cn www.astropilot.cn;

    ssl_certificate /path/to/fullchain.pem;
    ssl_certificate_key /path/to/privkey.pem;

    client_max_body_size 20m;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## 8. Firewall and security group

Open:

- `80/tcp`
- `443/tcp`

Do not expose `3000` publicly if Nginx is handling traffic.

## 9. Health checks

After deployment:

```bash
curl http://127.0.0.1:3000/api/health
curl https://astropilot.cn/api/health
```

Expected response:

```json
{"status":"ok"}
```

## 10. CRM AI smoke test

```bash
curl -X POST https://astropilot.cn/api/crm/ai \
  -H "Content-Type: application/json" \
  -d '{
    "action":"customer_summary",
    "language":"zh-CN",
    "customer":{"name":"张三","company":"Acme Trading","stage":"报价后"},
    "history":"客户正在比较三家供应商。",
    "goal":"判断下一步推进方式"
  }'
```

## Common pitfalls

- `npm start` used to be broken because it pointed to `node server.ts`; this has now been fixed to use `tsx server.ts`.
- If `/api/crm/ai` returns `OPENAI_API_KEY is not configured`, your `.env.local` is missing or not in the project root.
- If the site opens but static assets fail, rebuild with `npm run build`.
- If HTTPS works but the app generates wrong callback URLs, check `APP_URL`.

## Included deployment helpers

- `deploy/.env.production.example`: production env template
- `deploy/nginx.astropilot.cn.conf`: nginx reverse proxy template
- `deploy/deploy-ubuntu.sh`: simple server-side deployment checklist script
