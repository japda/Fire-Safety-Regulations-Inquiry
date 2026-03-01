import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const LAW_URL = "https://law.moj.gov.tw/LawClass/LawAll.aspx?pcode=D0120029";

export async function queryLaw(query: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: `請根據以下網址的「各類場所消防安全設備設置標準」條文內容，回答使用者的問題。
如果問題與該法規無關，請委婉告知只能回答該法規相關問題。
請標明引用的條文（例如：根據第 X 條...）。

使用者問題：${query}
網址：${LAW_URL}`,
      config: {
        tools: [{ urlContext: {} }],
        systemInstruction: "你是專業的台灣消防法規顧問，專門解答「各類場所消防安全設備設置標準」的相關問題。回答請精確、專業、有條理，並引用相關條文。使用繁體中文回答。"
      },
    });
    
    return response.text || "無法取得回答，請稍後再試。";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "發生錯誤，請稍後再試。";
  }
}
