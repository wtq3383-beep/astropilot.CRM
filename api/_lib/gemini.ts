import { GoogleGenAI, Type } from "@google/genai";

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY || "";
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  return new GoogleGenAI({ apiKey });
}

export async function runGeminiTask(action: string, payload: any) {
  const ai = getGeminiClient();

  switch (action) {
    case "marketing_email": {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `浣滀负涓€涓祫娣卞璐歌惀閿€涓撳锛屼负浠ヤ笅浜у搧鐢熸垚涓€灏佷笓涓氱殑鑻辨枃寮€鍙戜俊 (Cold Email)锛?
浜у搧鍚嶇О: ${payload.product}
鐩爣甯傚満: ${payload.targetMarket}
閭欢璇皟: ${payload.tone}
瑕佹眰锛氬寘鍚惛寮曚汉鐨勪富棰樿銆佷釜鎬у寲鐨勫紑鍦恒€佹竻鏅扮殑浠峰€间富寮犲拰鏄庣‘鐨勫彿鍙鍔ㄣ€?
铏界劧閭欢姝ｆ枃蹇呴』鏄嫳鏂囷紝浣嗚鍦ㄦ渶鍚庣敤涓枃绠€瑕佹€荤粨璇ラ偖浠剁殑钀ラ攢鎬濊矾銆?`,
      });
      return response.text;
    }

    case "analyze_customer_sentiment": {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `鏍规嵁浠ヤ笅涓庡璐稿鎴风殑娌熼€氳褰曪紝鍒嗘瀽瀹㈡埛鐨勬儏缁苟鎻愪緵涓枃寤鸿锛?\n"${payload.history}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sentiment: { type: Type.STRING },
              summary: { type: Type.STRING },
              nextStep: { type: Type.STRING },
            },
            required: ["sentiment", "summary", "nextStep"],
          },
        },
      });
      return JSON.parse(response.text || "{}");
    }

    case "generate_social_post": {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `浣滀负涓€涓祫娣辩ぞ浜ゅ獟浣撹惀閿€涓撳锛屼负浠ヤ笅浜у搧鐢熸垚涓€鏉￠€傚悎 ${payload.platform} 骞冲彴鐨勮惀閿€鍔ㄦ€侊細
浜у搧鍚嶇О: ${payload.product}
钀ラ攢鐩爣: ${payload.goal}
瑕佹眰锛氬寘鍚惛寮曚汉鐨勫紑澶淬€佹牳蹇冨崠鐐广€佺浉鍏崇殑 Hashtags 鍜屾槑纭殑 Call to Action銆?
璇锋牴鎹?${payload.platform} 鐨勭壒鐐硅皟鏁存枃妗堥鏍笺€?
铏界劧鏂囨姝ｆ枃蹇呴』鏄嫳鏂囷紝浣嗚鍦ㄦ渶鍚庣敤涓枃绠€瑕佹€荤粨璇ュ姩鎬佺殑钀ラ攢閫昏緫銆?`,
      });
      return response.text;
    }

    case "discover_leads": {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `浣滀负涓€涓璐歌幏瀹笓瀹讹紝璇锋牴鎹互涓嬭涓氬拰鍦板尯锛屾ā鎷熸悳绱㈠苟鍒楀嚭 5 涓綔鍦ㄧ殑楂樹环鍊煎鎴凤紙閲囪喘鍟嗭級锛?
琛屼笟/浜у搧: ${payload.niche}
鍦板尯: ${payload.region}

璇蜂互 JSON 鏍煎紡杩斿洖锛屽寘鍚互涓嬪瓧娈碉細
- companyName
- country
- website
- contactPerson
- role
- painPoint
- strategy`,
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
              required: ["companyName", "country", "website", "contactPerson", "role", "painPoint", "strategy"],
            },
          },
        },
      });
      return JSON.parse(response.text || "[]");
    }

    case "google_search_leads": {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `浣跨敤 Google 鎼滅储鏌ユ壘涓庝互涓嬫煡璇㈢浉鍏崇殑鐪熷疄娼滃湪瀹㈡埛鎴栧叕鍙镐俊鎭細
鏌ヨ鍏抽敭璇? ${payload.query}
鐩爣鍥藉: ${payload.country || "鍏ㄧ悆"}

璇锋彁鍙?5 涓湡瀹炲瓨鍦ㄧ殑鍏徃锛屽苟鎻愪緵瀹冧滑鐨勮缁嗕俊鎭€?
璇蜂互 JSON 鏍煎紡杩斿洖銆?`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                companyName: { type: Type.STRING },
                website: { type: Type.STRING },
                country: { type: Type.STRING },
                contactInfo: { type: Type.STRING },
                socialMedia: { type: Type.STRING },
                keyContact: { type: Type.STRING },
                description: { type: Type.STRING },
                sourceUrl: { type: Type.STRING },
              },
              required: ["companyName", "website", "country", "contactInfo", "socialMedia", "keyContact", "description", "sourceUrl"],
            },
          },
        },
      });
      return JSON.parse(response.text || "[]");
    }

    case "classify_customer": {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `鏍规嵁浠ヤ笅瀹㈡埛淇℃伅鍜屾矡閫氬巻鍙诧紝灏嗚瀹㈡埛鍒嗙被涓?A銆丅 鎴?C 绾э細
瀹㈡埛淇℃伅: ${JSON.stringify(payload.customerData)}
娌熼€氬巻鍙? ${payload.history}

璇蜂互 JSON 鏍煎紡杩斿洖锛屽寘鍚細
- category
- reason
- suggestion`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              category: { type: Type.STRING },
              reason: { type: Type.STRING },
              suggestion: { type: Type.STRING },
            },
            required: ["category", "reason", "suggestion"],
          },
        },
      });
      return JSON.parse(response.text || "{}");
    }

    case "generate_follow_up_message": {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `涓哄鎴?${payload.customerName} 鐢熸垚 3 涓笉鍚岀殑鑷姩璺熻繘鍥炲閫夐」銆?
娌熼€氳儗鏅? ${payload.history}
鏈璺熻繘鐩爣: ${payload.goal}

璇蜂互 JSON 鏁扮粍鏍煎紡杩斿洖锛屾瘡涓璞″寘鍚細
- title
- english
- chinese`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                english: { type: Type.STRING },
                chinese: { type: Type.STRING },
              },
              required: ["title", "english", "chinese"],
            },
          },
        },
      });
      return JSON.parse(response.text || "[]");
    }

    default:
      throw new Error(`Unsupported Gemini action: ${action}`);
  }
}
