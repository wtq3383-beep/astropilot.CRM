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

export async function createOpenAIResponse(body: any) {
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
