
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY || '' });

export const generateMarketingEmail = async (product: string, targetMarket: string, tone: string) => {
  try {
    console.log("Generating marketing email for:", product);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `作为一个资深外贸营销专家，为以下产品生成一封专业的英文开发信 (Cold Email)：
      产品名称: ${product}。
      目标市场: ${targetMarket}。
      邮件语调: ${tone}。
      要求：包含吸引人的主题行、个性化的开场、清晰的价值主张和明确的 Call to Action。
      虽然邮件正文必须是英文，但请在最后用中文简要总结该邮件的营销思路。`,
    });
    console.log("Email generated successfully");
    return response.text;
  } catch (error) {
    console.error("Error generating email:", error);
    return "无法生成 AI 内容。请检查您的 API 密钥设置。";
  }
};

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
  });
};

export const generateVeoVideo = async (imageFile: File, prompt: string) => {
  try {
    console.log("Generating Veo video...");
    const aiInstance = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.API_KEY || '' });
    const base64Img = await fileToBase64(imageFile);
    
    let operation = await aiInstance.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: prompt,
      image: {
        imageBytes: base64Img,
        mimeType: imageFile.type,
      },
      config: {
        numberOfVideos: 1,
        resolution: '1080p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 5000));
      operation = await aiInstance.operations.getVideosOperation({ operation: operation });
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    const response = await fetch(`${downloadLink}&key=${process.env.GEMINI_API_KEY || process.env.API_KEY}`);
    const blob = await response.blob();
    console.log("Video generated successfully");
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error("Error generating video:", error);
    return null;
  }
};

export const analyzeCustomerSentiment = async (history: string) => {
  try {
    console.log("Analyzing sentiment...");
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `根据以下与外贸客户的沟通记录，分析客户的情绪并提供中文建议：
      
      "${history}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: { type: Type.STRING, description: "情绪类别：积极/中立/消极" },
            summary: { type: Type.STRING, description: "沟通要点总结" },
            nextStep: { type: Type.STRING, description: "建议的下一步跟进动作" },
          },
          required: ["sentiment", "summary", "nextStep"]
        }
      }
    });
    console.log("Sentiment analysis complete");
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Error analyzing sentiment:", error);
    return null;
  }
};

export const generateSocialPost = async (product: string, platform: string, goal: string) => {
  try {
    console.log("Generating social post for:", product, "on", platform);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `作为一个资深社交媒体营销专家，为以下产品生成一条适合 ${platform} 平台的营销动态：
      产品名称: ${product}。
      营销目标: ${goal}。
      要求：包含吸引人的 Hook、核心卖点、相关的 Hashtags 和明确的 Call to Action。
      请根据 ${platform} 的特点（如 LinkedIn 偏专业，Twitter 偏简洁，Instagram 偏视觉感）调整文案风格。
      虽然文案正文必须是英文，但请在最后用中文简要总结该动态的营销逻辑。`,
    });
    console.log("Social post generated successfully");
    return response.text;
  } catch (error) {
    console.error("Error generating social post:", error);
    return "无法生成 AI 内容。";
  }
};

export const discoverLeads = async (niche: string, region: string) => {
  try {
    console.log("Discovering leads for:", niche, "in", region);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `作为一个外贸获客专家，请根据以下行业和地区，模拟搜索并列出 5 个潜在的高价值客户（采购商）：
      行业/产品: ${niche}。
      地区: ${region}。
      
      请以 JSON 格式返回，包含以下字段：
      - companyName: 公司名称
      - country: 国家
      - website: 官方网站 (模拟)
      - contactPerson: 建议联系人姓名
      - role: 职位
      - painPoint: 他们的潜在痛点
      - strategy: 建议的切入策略`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              companyName: { type: Type.STRING },
              country: { type: Type.STRING },
              website: { type: Type.STRING },
              contactPerson: { type: Type.STRING },
              role: { type: Type.STRING },
              painPoint: { type: Type.STRING },
              strategy: { type: Type.STRING },
            },
            required: ["companyName", "country", "website", "contactPerson", "role", "painPoint", "strategy"]
          }
        }
      }
    });
    console.log("Leads discovered successfully");
    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Error discovering leads:", error);
    return [];
  }
};

export const googleSearchLeads = async (query: string, country: string = "") => {
  try {
    console.log("Searching Google for leads:", query, "in", country);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `使用 Google 搜索查找与以下查询相关的真实潜在客户或公司信息：
      查询关键词: ${query}
      目标国家: ${country || '全球'}
      
      请提取 5 个真实存在的公司，并提供它们的详细信息。
      要求包含：公司名称、官方网站、国家、联系方式（电话/邮箱）、社媒链接（LinkedIn/Facebook等）、关键联系人信息（姓名/职位）。
      请以 JSON 格式返回。`,
      config: {
        tools: [{ googleSearch: {} }],
        // Note: googleSearch grounding might not support responseSchema directly in some cases
        // If it fails, we might need to parse the text manually or use a two-step process
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              companyName: { type: Type.STRING },
              website: { type: Type.STRING },
              country: { type: Type.STRING },
              contactInfo: { type: Type.STRING, description: "电话或电子邮箱" },
              socialMedia: { type: Type.STRING, description: "社媒主页链接" },
              keyContact: { type: Type.STRING, description: "关键联系人姓名及职位" },
              description: { type: Type.STRING },
              sourceUrl: { type: Type.STRING, description: "来源网页 URL" }
            },
            required: ["companyName", "website", "country", "contactInfo", "socialMedia", "keyContact", "description", "sourceUrl"]
          }
        }
      }
    });
    console.log("Google search complete");
    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Error searching leads with Google:", error);
    return [];
  }
};

export const classifyCustomer = async (customerData: any, history: string) => {
  try {
    console.log("Classifying customer...");
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `根据以下客户信息和沟通历史，将该客户分类为 A、B 或 C 级：
      客户信息: ${JSON.stringify(customerData)}
      沟通历史: ${history}
      
      分类标准：
      - A: 核心客户。有明确采购意向，预算充足，沟通频繁且积极。
      - B: 普通客户。有一定意向，但可能还在对比或预算审批中。
      - C: 潜在客户。仅有初步询价，或沟通断断续续，意向不明确。
      
      请以 JSON 格式返回，包含：
      - category: "A" | "B" | "C"
      - reason: 分类理由 (中文)
      - suggestion: 针对该级别的跟进建议 (中文)`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING },
            reason: { type: Type.STRING },
            suggestion: { type: Type.STRING }
          },
          required: ["category", "reason", "suggestion"]
        }
      }
    });
    console.log("Classification complete");
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Error classifying customer:", error);
    return null;
  }
};

export const generateFollowUpMessage = async (customerName: string, history: string, goal: string) => {
  try {
    console.log("Generating follow-up message for:", customerName);
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `为客户 ${customerName} 生成 3 个不同的自动跟进回复选项。
      沟通背景: ${history}
      本次跟进目标: ${goal}
      
      要求：
      1. 引用之前的沟通细节，显得亲切自然。
      2. 语气专业且有礼貌。
      3. 每个选项应有不同的侧重点（例如：专业严谨型、亲切友好型、简洁直接型）。
      4. 每个选项必须包含英文原文和准确的中文翻译。
      
      请以 JSON 数组格式返回，每个对象包含：
      - title: 选项标题 (如 "专业严谨型")
      - english: 英文消息正文
      - chinese: 中文翻译正文`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              english: { type: Type.STRING },
              chinese: { type: Type.STRING }
            },
            required: ["title", "english", "chinese"]
          }
        }
      }
    });
    console.log("Follow-up messages generated successfully");
    return JSON.parse(response.text || '[]');
  } catch (error) {
    console.error("Error generating follow-up:", error);
    return [];
  }
};
