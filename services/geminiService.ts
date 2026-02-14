
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { PaymentMethod } from "../types";

const MODEL_NAME = 'gemini-3-pro-preview';

export const analyzeInvoiceImage = async (base64Image: string): Promise<any> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const prompt = `Analyze this invoice/receipt image and extract the following details in JSON format:
  - vendorName (string)
  - invoiceNumber (string)
  - amount (number)
  - invoiceDate (string, YYYY-MM-DD)
  - dueDate (string, YYYY-MM-DD)
  - suggestedPaymentMethod (one of: "${PaymentMethod.CASH}", "${PaymentMethod.ONLINE_TRANSFER}", "${PaymentMethod.DEPOSIT}")
  - summary (short description of the bill)
  
  If details are missing, provide your best guess based on typical patterns.`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: {
      parts: [
        { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
        { text: prompt }
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          vendorName: { type: Type.STRING },
          invoiceNumber: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          invoiceDate: { type: Type.STRING },
          dueDate: { type: Type.STRING },
          suggestedPaymentMethod: { type: Type.STRING },
          summary: { type: Type.STRING }
        }
      }
    }
  });

  return JSON.parse(response.text || '{}');
};

export const chatWithThinking = async (history: { role: string; parts: { text: string }[] }[], currentMessage: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Create a chat session with deep thinking enabled
  const response = await ai.models.generateContent({
    model: MODEL_NAME,
    contents: [...history, { role: 'user', parts: [{ text: currentMessage }] }],
    config: {
      thinkingConfig: { thinkingBudget: 32768 },
      systemInstruction: "You are an expert financial advisor for a corporate bill payment app. Use your thinking budget to provide highly accurate, structured, and strategic financial advice regarding bill management, cash flow, and tax implications of business payments. Always be professional and concise in your final output."
    }
  });

  return response.text;
};