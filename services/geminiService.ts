type GeminiAction =
  | "marketing_email"
  | "generate_veo_video"
  | "analyze_customer_sentiment"
  | "generate_social_post"
  | "discover_leads"
  | "google_search_leads"
  | "classify_customer"
  | "generate_follow_up_message";

async function callGeminiApi(action: GeminiAction, payload: Record<string, unknown>) {
  const response = await fetch("/api/gemini", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ action, payload }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || `Gemini API request failed with ${response.status}`);
  }

  return data.result;
}

export const generateMarketingEmail = async (product: string, targetMarket: string, tone: string) => {
  try {
    return await callGeminiApi("marketing_email", { product, targetMarket, tone });
  } catch (error) {
    console.error("Error generating email:", error);
    return "无法生成 AI 内容，请检查服务器端的 Gemini 配置。";
  }
};

export const generateVeoVideo = async (_imageFile: File, _prompt: string) => {
  console.warn("Veo video generation is disabled in the Vercel deployment.");
  return null;
};

export const analyzeCustomerSentiment = async (history: string) => {
  try {
    return await callGeminiApi("analyze_customer_sentiment", { history });
  } catch (error) {
    console.error("Error analyzing sentiment:", error);
    return null;
  }
};

export const generateSocialPost = async (product: string, platform: string, goal: string) => {
  try {
    return await callGeminiApi("generate_social_post", { product, platform, goal });
  } catch (error) {
    console.error("Error generating social post:", error);
    return "无法生成 AI 内容，请检查服务器端的 Gemini 配置。";
  }
};

export const discoverLeads = async (niche: string, region: string) => {
  try {
    return await callGeminiApi("discover_leads", { niche, region });
  } catch (error) {
    console.error("Error discovering leads:", error);
    return [];
  }
};

export const googleSearchLeads = async (query: string, country: string = "") => {
  try {
    return await callGeminiApi("google_search_leads", { query, country });
  } catch (error) {
    console.error("Error searching leads with Google:", error);
    return [];
  }
};

export const classifyCustomer = async (customerData: any, history: string) => {
  try {
    return await callGeminiApi("classify_customer", { customerData, history });
  } catch (error) {
    console.error("Error classifying customer:", error);
    return null;
  }
};

export const generateFollowUpMessage = async (customerName: string, history: string, goal: string) => {
  try {
    return await callGeminiApi("generate_follow_up_message", { customerName, history, goal });
  } catch (error) {
    console.error("Error generating follow-up:", error);
    return [];
  }
};
