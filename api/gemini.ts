import { runGeminiTask } from "./_lib/gemini";

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { action, payload } = req.body || {};

  if (!action) {
    return res.status(400).json({ error: "Missing action" });
  }

  if (action === "generate_veo_video") {
    return res.status(501).json({
      error: "Veo video generation is not supported in this Vercel deployment.",
    });
  }

  try {
    const result = await runGeminiTask(action, payload || {});
    return res.status(200).json({ result });
  } catch (error) {
    console.error("Gemini request failed:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Unknown Gemini error",
    });
  }
}
