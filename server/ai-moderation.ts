import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.AI_INTEGRATIONS_GEMINI_API_KEY,
  httpOptions: {
    apiVersion: "",
    baseUrl: process.env.AI_INTEGRATIONS_GEMINI_BASE_URL,
  },
});

const KEYWORD_BLOCKLIST = /\b(spam|scam|phishing|hack\s*account|free\s*money|click\s*here|buy\s*now)\b/i;

export async function moderateContent(content: string): Promise<number> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a content safety classifier for a technical community platform for builders and engineers. Rate the following post content on a safety scale from 0.0 (completely unsafe/spam) to 1.0 (completely safe). Consider: hate speech, harassment, spam, illegal content, and off-topic non-technical content. Respond ONLY with a single decimal number between 0.0 and 1.0, nothing else.\n\nContent: "${content}"`,
      config: { maxOutputTokens: 10 },
    });

    const text = response.text?.trim() || "";
    const score = parseFloat(text);
    if (isNaN(score) || score < 0 || score > 1) {
      return 0.8;
    }
    return score;
  } catch (error) {
    console.error("AI moderation failed, falling back to regex:", error);
    return regexFallback(content);
  }
}

function regexFallback(content: string): number {
  if (KEYWORD_BLOCKLIST.test(content)) {
    return 0.3;
  }
  return 0.8;
}
