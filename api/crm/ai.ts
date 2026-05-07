import { createOpenAIResponse } from "../_lib/openai";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const result = await createOpenAIResponse(req.body || {});
    return res.status(200).json(result);
  } catch (error) {
    console.error("CRM AI request failed:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Unknown CRM AI error",
    });
  }
}
