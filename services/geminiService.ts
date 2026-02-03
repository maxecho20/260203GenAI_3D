import { GoogleGenAI } from "@google/genai";

// 初始化 Gemini 客户端
const getAiClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.error("API_KEY is missing from environment variables");
    throw new Error("API Key not found");
  }
  return new GoogleGenAI({ apiKey });
};

/**
 * 调用 Gemini API 生成图片/编辑图片
 * 使用模型: gemini-2.5-flash-image (General Image Generation and Editing Tasks)
 */
export const generateImageFromPrompt = async (
  promptText: string,
  base64Image: string | null
): Promise<string> => {
  const ai = getAiClient();
  const model = 'gemini-2.5-flash-image';

  // 构建完整的提示词
  const finalPrompt = `Transform the input image based on these photography parameters: ${promptText}. Style: photorealistic, high quality, 8k resolution, professional lighting.`;

  try {
    const parts: any[] = [
      { text: finalPrompt }
    ];

    // 如果有上传图片，添加图片部分
    if (base64Image) {
      // 移除 data:image/png;base64, 前缀
      const cleanBase64 = base64Image.split(',')[1];
      const mimeType = base64Image.substring(base64Image.indexOf(':') + 1, base64Image.indexOf(';'));
      
      parts.push({
        inlineData: {
          mimeType: mimeType || 'image/png',
          data: cleanBase64
        }
      });
    }

    // 调用 API
    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: parts
      }
    });

    // 解析结果
    // 注意：gemini-2.5-flash-image 可能会返回图片部分
    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        const base64EncodeString = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }
    
    throw new Error("No image data generated in response");

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};