export const env = {
  GEMINI_API_KEY: process.env.GEMINI_API_KEY ?? "",
  WEAVIATE_URL: process.env.WEAVIATE_URL ?? "http://localhost:8080",
} as const;

export function ensureEnv(): void {
  if (!env.GEMINI_API_KEY) {
    throw new Error(
      "GEMINI_API_KEY is required. Set it in .env or environment. See .env.example"
    );
  }
}
