<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/9ec785ba-401c-4cb2-b352-adda4550d9c6

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set `OPENAI_API_KEY` and `GEMINI_API_KEY` in `.env.local`
3. Run the frontend only:
   `npm run dev`
4. Run frontend plus Vercel API routes:
   `npm run dev:vercel`

## CRM OpenAI API

Set `OPENAI_API_KEY` in your local environment or `.env.local`, then call the backend endpoint instead of exposing the key in the browser.

Full reference:
`docs/crm-ai-api.md`

Vercel deployment guide:
`docs/vercel-deploy.md`

Alibaba Cloud deployment guide:
`docs/deploy-aliyun.md`

Deployment templates:
`deploy/.env.production.example`
`deploy/nginx.astropilot.cn.conf`
`deploy/deploy-ubuntu.sh`

```powershell
$body = @{
  action = "follow_up"
  language = "zh-CN"
  customer = @{
    name = "张三"
    stage = "报价后"
    concern = "价格和交付周期"
  }
  history = "客户上周询问 MOQ 和海运时间，正在比较三家供应商。"
  goal = "推动客户确认样品订单"
} | ConvertTo-Json -Depth 10

Invoke-RestMethod `
  -Method Post `
  -Uri "http://localhost:3000/api/crm/ai" `
  -ContentType "application/json" `
  -Body $body
```

Supported `action` values:

- `customer_summary`
- `follow_up`
- `customer_classification`
- `sales_strategy`
- `custom`
