
import express from "express";
import { createServer as createViteServer, loadEnv } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const env = loadEnv(process.env.NODE_ENV || "development", process.cwd(), "");

for (const [key, value] of Object.entries(env)) {
  if (!(key in process.env)) {
    process.env[key] = value;
  }
}

type CrmAiAction =
  | "customer_summary"
  | "follow_up"
  | "customer_classification"
  | "sales_strategy"
  | "custom";

const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";

function extractOutputText(response: any): string {
  if (typeof response.output_text === "string") {
    return response.output_text;
  }

  const textParts: string[] = [];
  for (const item of response.output || []) {
    for (const content of item.content || []) {
      if (typeof content.text === "string") {
        textParts.push(content.text);
      }
    }
  }

  return textParts.join("\n").trim();
}

function tryParseJson(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    return match ? JSON.parse(match[0]) : null;
  }
}

function buildCrmPrompt(body: any) {
  const action = (body.action || "custom") as CrmAiAction;
  const language = body.language || "zh-CN";
  const customer = body.customer || {};
  const history = body.history || "";
  const goal = body.goal || "";

  const baseInput = {
    customer,
    history,
    goal,
    input: body.input || "",
  };

  const prompts: Record<CrmAiAction, string> = {
    customer_summary:
      "Summarize this CRM customer record for a sales rep. Return JSON with: summary, keySignals, risks, recommendedNextStep.",
    follow_up:
      "Generate three practical follow-up messages. Return JSON array items with: title, tone, message, reason.",
    customer_classification:
      "Classify the customer as A, B, or C. Return JSON with: category, confidence, reason, suggestedAction.",
    sales_strategy:
      "Create a sales strategy for this customer. Return JSON with: positioning, objections, talkingPoints, nextActions.",
    custom:
      body.instruction ||
      "Analyze the CRM data and return concise, actionable JSON for a sales workflow.",
  };

  return {
    instructions:
      `You are a CRM sales assistant. Respond in ${language}. ` +
      "Return valid JSON only, without markdown fences.",
    input: `${prompts[action]}\n\nCRM_DATA:\n${JSON.stringify(baseInput, null, 2)}`,
  };
}

async function createOpenAIResponse(body: any) {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const { instructions, input } = buildCrmPrompt(body);
  const requestBody = {
    model: process.env.OPENAI_MODEL || "gpt-5",
    instructions,
    input,
  };

  const response = await fetch(OPENAI_RESPONSES_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  const payload = await response.json();
  if (!response.ok) {
    const message = payload?.error?.message || "OpenAI request failed";
    throw new Error(`${response.status} ${message}`);
  }

  const text = extractOutputText(payload);
  return {
    id: payload.id,
    model: payload.model,
    text,
    json: tryParseJson(text),
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);
  const HOST = process.env.HOST || "0.0.0.0";

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.post("/api/crm/ai", async (req, res) => {
    try {
      const result = await createOpenAIResponse(req.body);
      res.json(result);
    } catch (error) {
      console.error("CRM AI request failed:", error);
      res.status(500).json({
        error: error instanceof Error ? error.message : "Unknown CRM AI error",
      });
    }
  });

  // Simulated OAuth URL
  app.get("/api/auth/url", (req, res) => {
    const provider = req.query.provider || "linkedin";
    const baseUrl = process.env.APP_URL || `http://localhost:${PORT}`;
    res.json({ url: `${baseUrl}/auth/mock-login?provider=${provider}` });
  });

  // Mock Login Page (to simulate the external provider)
  app.get("/auth/mock-login", (req, res) => {
    const provider = req.query.provider;
    const providerNames: Record<string, string> = {
      facebook: "Facebook",
      x: "X (Twitter)",
      line: "Line",
      wechat: "WeChat",
      linkedin: "LinkedIn",
      pinterest: "Pinterest",
      whatsapp: "WhatsApp",
      kakaotalk: "KakaoTalk",
      snapchat: "Snapchat",
      telegram: "Telegram"
    };
    const name = providerNames[provider as string] || provider;

    res.send(`
      <html>
        <head>
          <title>Authorize ${name}</title>
          <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="bg-slate-50 flex items-center justify-center h-screen">
          <div class="bg-white p-8 rounded-xl shadow-xl border border-slate-200 max-w-md w-full text-center">
            <h1 class="text-2xl font-bold mb-4">Authorize GlobalTrade CRM</h1>
            <p class="text-slate-600 mb-6">GlobalTrade CRM Pro would like to access your ${name} account to automate lead generation and marketing.</p>
            <div class="space-y-3">
              <a href="/auth/callback?provider=${provider}&code=mock_code_123" class="block w-full bg-orange-600 text-white py-3 rounded-lg font-bold hover:bg-orange-700">Allow Access</a>
              <button onclick="window.close()" class="block w-full bg-slate-100 text-slate-600 py-3 rounded-lg font-bold hover:bg-slate-200">Cancel</button>
            </div>
          </div>
        </body>
      </html>
    `);
  });

  // OAuth Callback
  app.get("/auth/callback", (req, res) => {
    const { code, provider } = req.query;
    
    // Send success message to parent window and close popup
    res.send(`
      <html>
        <body>
          <script>
            if (window.opener) {
              window.opener.postMessage({ 
                type: 'OAUTH_AUTH_SUCCESS', 
                provider: '${provider}',
                code: '${code}'
              }, '*');
              window.close();
            } else {
              window.location.href = '/';
            }
          </script>
          <p>Authentication successful. This window should close automatically.</p>
        </body>
      </html>
    `);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
  });
}

startServer();
