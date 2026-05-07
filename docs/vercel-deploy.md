# Deploy To Vercel

This project now supports a Vercel deployment model:

- Vite frontend builds to `dist`
- Serverless API routes live in `/api`
- OAuth mock pages are exposed through rewrites from `/auth/*`

## Required Vercel environment variables

Set these in the Vercel project settings:

```env
APP_URL=https://astropilot.cn
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-5
GEMINI_API_KEY=your_gemini_api_key
```

Notes:

- `OPENAI_API_KEY` powers `/api/crm/ai`
- `GEMINI_API_KEY` powers `/api/gemini`
- `APP_URL` is used by `/api/auth/url`

## Local development

Frontend only:

```bash
npm run dev
```

Frontend + Vercel API routes:

```bash
npm run dev:vercel
```

## Deploy steps

1. Push the repo to GitHub
2. Import the repo into Vercel
3. Set the environment variables above
4. Set the production domain to `astropilot.cn`
5. Add `www.astropilot.cn` if needed
6. Trigger deploy

## Domain setup

In Vercel:

- Add `astropilot.cn`
- Add `www.astropilot.cn`

In Alibaba Cloud DNS:

- Point `@` to Vercel's target
- Point `www` to Vercel's target

Use the exact values Vercel shows in the domain settings, not the old ECS IP.

## Included API routes

- `GET /api/health`
- `POST /api/crm/ai`
- `POST /api/gemini`
- `GET /api/auth/url`
- `GET /auth/mock-login`
- `GET /auth/callback`

## Important behavior changes

- Gemini text features now run on the server through `/api/gemini`
- The browser no longer receives the Gemini API key
- Realtime voice assistant is intentionally disabled in the Vercel deployment
- Veo video generation is currently disabled in the Vercel deployment because it does not fit well into short-lived serverless execution
