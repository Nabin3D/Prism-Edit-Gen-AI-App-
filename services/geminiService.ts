import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = 'gemini-2.5-flash-image';

/**
 * Helper to convert a base64 string (with data URI header) to raw base64
 */
const cleanBase64 = (dataUri: string): string => {
  return dataUri.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');
};

const getMimeType = (dataUri: string): string => {
  const match = dataUri.match(/^data:image\/(.*?);base64,/);
  return match ? `image/${match[1]}` : 'image/png';
};

/**
 * Sends an edit request to Gemini.
 * Uses the image + text prompt strategy.
 * Supports an optional secondary image for composition/reference tasks.
 */
export const editImageWithGemini = async (
  imageBase64: string,
  prompt: string,
  secondaryImageBase64?: string | null
): Promise<string> => {
  try {
    const parts: any[] = [
      {
        inlineData: {
          data: cleanBase64(imageBase64),
          mimeType: getMimeType(imageBase64),
        },
      }
    ];

    if (secondaryImageBase64) {
      parts.push({
        inlineData: {
          data: cleanBase64(secondaryImageBase64),
          mimeType: getMimeType(secondaryImageBase64),
        },
      });
    }

    const instructions = secondaryImageBase64
      ? `Edit the first image provided. Use the second image as a source/asset/reference to be incorporated into the first image. Instruction: ${prompt}. Return ONLY the final edited image.`
      : `Edit this image. Instruction: ${prompt}. Return ONLY the image.`;

    parts.push({
      text: instructions,
    });

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: parts,
      },
    });

    // We need to find the image part in the response
    const candidates = response.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error("No response from Gemini.");
    }

    const responseParts = candidates[0].content.parts;
    let resultImageBase64 = '';

    for (const part of responseParts) {
      if (part.inlineData && part.inlineData.data) {
        resultImageBase64 = part.inlineData.data;
        break;
      }
    }

    if (!resultImageBase64) {
       // Fallback: sometimes it might refuse or return text.
       // If there is text, throw it as an error message
       const textPart = responseParts.find(p => p.text);
       if (textPart) {
         throw new Error(`Gemini refused to edit: ${textPart.text}`);
       }
       throw new Error("Gemini did not return an image.");
    }

    return `data:image/png;base64,${resultImageBase64}`;
  } catch (error: any) {
    console.error("Gemini Edit Error:", error);
    throw new Error(error.message || "Failed to process image");
  }
};

/**
 * Generate an image from scratch (optional feature, but good for testing)
 */
export const generateImageWithGemini = async (prompt: string): Promise<string> => {
  try {
    // Using flash-image for generation as well
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [{ text: prompt }],
      },
    });

     const parts = response.candidates?.[0]?.content?.parts;
     if (!parts) throw new Error("No content generated");

     const imagePart = parts.find(p => p.inlineData);
     if (imagePart && imagePart.inlineData && imagePart.inlineData.data) {
        return `data:image/png;base64,${imagePart.inlineData.data}`;
     }
     
     throw new Error("No image generated");
  } catch (error: any) {
     console.error("Gemini Generate Error:", error);
     throw new Error(error.message || "Failed to generate image");
  }
}