import { GoogleGenAI } from "@google/genai";

/**
 * Generates an image based on a text prompt using the Gemini API.
 * Returns a base64 string of the image.
 */
export const generateImage = async (prompt: string, retries = 5, delay = 10000): Promise<string> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    
    const enhancedPrompt = `High quality manga or anime style illustration. ${prompt}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: enhancedPrompt,
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: "1K"
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        const base64EncodeString: string = part.inlineData.data;
        return `data:image/png;base64,${base64EncodeString}`;
      }
    }

    throw new Error("No image data returned from Gemini API");
  } catch (error: any) {
    console.error("Image Gen Error:", error);
    
    if (retries > 0) {
      console.log(`Error hit. Retrying in ${delay}ms... (${retries} attempts left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return generateImage(prompt, retries - 1, delay * 2);
    }

    if (error?.message?.includes("429") || error?.message?.includes("RESOURCE_EXHAUSTED") || error?.status === "RESOURCE_EXHAUSTED") {
        throw new Error("Image generation rate limit exceeded. Please wait a minute and try again.");
    }

    throw error;
  }
};
