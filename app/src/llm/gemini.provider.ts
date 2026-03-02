import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { env } from "../config/env.js";

let model: ChatGoogleGenerativeAI | null = null;

export function getGeminiModel(): ChatGoogleGenerativeAI {
  if (!model) {
    model = new ChatGoogleGenerativeAI({
      model: "gemini-2.0-flash",
      apiKey: env.GEMINI_API_KEY,
      streaming: true,
    });
  }
  return model;
}
