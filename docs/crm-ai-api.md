# CRM AI API

This project exposes a server-side CRM AI endpoint that wraps the OpenAI Responses API:

```http
POST /api/crm/ai
Content-Type: application/json
```

Use this endpoint from your CRM or integration layer instead of calling `chatgpt.com/backend-api/...`.

## Required server environment

Set these values on the server:

```env
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-5
```

`server.ts` now loads `.env`, `.env.local`, and matching Vite env files during local development.

## Request body

Supported top-level fields:

```json
{
  "action": "follow_up",
  "language": "zh-CN",
  "customer": {
    "name": "张三",
    "company": "Acme Trading",
    "stage": "报价后",
    "concern": "价格和交付周期"
  },
  "history": "客户上周询问 MOQ 和海运时间，正在比较三家供应商。",
  "goal": "推动客户确认样品订单",
  "input": "附加自由文本上下文",
  "instruction": "仅在 action=custom 时使用"
}
```

Field notes:

- `action`: required in practice. Supported values are `customer_summary`, `follow_up`, `customer_classification`, `sales_strategy`, `custom`.
- `language`: optional. Defaults to `zh-CN`.
- `customer`: optional object, but you should provide it for useful CRM output.
- `history`: optional string for conversation or activity history.
- `goal`: optional string describing the business goal.
- `input`: optional free-form extra context.
- `instruction`: only used when `action` is `custom`.

## Response shape

The endpoint returns:

```json
{
  "id": "resp_123",
  "model": "gpt-5",
  "text": "{...raw model output...}",
  "json": {
    "...parsedJsonWhenAvailable": true
  }
}
```

Field notes:

- `text`: raw extracted model text.
- `json`: parsed JSON if the model returned valid JSON, otherwise `null`.

## Action-specific expected JSON

### `customer_summary`

Expected `json` shape:

```json
{
  "summary": "客户摘要",
  "keySignals": ["信号1", "信号2"],
  "risks": ["风险1"],
  "recommendedNextStep": "建议下一步"
}
```

### `follow_up`

Expected `json` shape:

```json
[
  {
    "title": "方案一",
    "tone": "professional",
    "message": "跟进内容",
    "reason": "为什么这样写"
  }
]
```

### `customer_classification`

Expected `json` shape:

```json
{
  "category": "A",
  "confidence": "high",
  "reason": "分类原因",
  "suggestedAction": "建议动作"
}
```

### `sales_strategy`

Expected `json` shape:

```json
{
  "positioning": "定位",
  "objections": ["异议1"],
  "talkingPoints": ["话术点1"],
  "nextActions": ["下一步1"]
}
```

### `custom`

The structure depends on your `instruction`. Prefer asking for explicit JSON keys.

## Required headers

For your CRM calling this project endpoint, keep:

```http
Content-Type: application/json
```

Usually you will also want:

```http
Accept: application/json
```

Everything else is optional unless your own gateway adds auth, tracing, or tenant headers.

## PowerShell example

```powershell
$body = @{
  action = "follow_up"
  language = "zh-CN"
  customer = @{
    name = "张三"
    company = "Acme Trading"
    stage = "报价后"
    concern = "价格和交付周期"
  }
  history = "客户上周询问 MOQ 和海运时间，正在比较三家供应商。"
  goal = "推动客户确认样品订单"
} | ConvertTo-Json -Depth 10

Invoke-RestMethod `
  -Method Post `
  -Uri "http://localhost:3000/api/crm/ai" `
  -Headers @{ Accept = "application/json" } `
  -ContentType "application/json" `
  -Body $body
```

## Node.js example

```js
const payload = {
  action: "customer_summary",
  language: "zh-CN",
  customer: {
    name: "张三",
    company: "Acme Trading",
    stage: "初次报价后"
  },
  history: "客户问了交期、包装和样品费。",
  goal: "识别成交阻碍并建议下一步"
};

const response = await fetch("http://localhost:3000/api/crm/ai", {
  method: "POST",
  headers: {
    "content-type": "application/json",
    "accept": "application/json"
  },
  body: JSON.stringify(payload)
});

console.log(await response.json());
```

## Python example

```python
import requests

payload = {
    "action": "customer_classification",
    "language": "zh-CN",
    "customer": {
        "name": "张三",
        "company": "Acme Trading",
        "annualVolume": "200k USD"
    },
    "history": "客户连续两周主动跟进样品和价格，但尚未确认付款。",
    "goal": "判断优先级"
}

response = requests.post(
    "http://localhost:3000/api/crm/ai",
    headers={
        "Content-Type": "application/json",
        "Accept": "application/json",
    },
    json=payload,
    timeout=30,
)

print(response.json())
```

## CRM integration guidance

- Put `OPENAI_API_KEY` only on the server side.
- Have the CRM call `/api/crm/ai`, not `api.openai.com` directly from the browser.
- Store the normalized `json` result back into your CRM record for auditability.
- If you need deterministic downstream automation, validate `response.json` before writing it to your CRM.

## About `chatgpt.com/backend-api/wham/apps`

From direct probing we only confirmed:

```text
GET  -> 405 Method Not Allowed
POST -> 401 Unauthorized without ChatGPT web session
```

That endpoint is a ChatGPT web internal API, not a supported production integration surface. Use it only for browser-side investigation, not CRM backend integration.
