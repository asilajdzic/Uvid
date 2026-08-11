/**
 * Central env access. Server-only secrets stay unprefixed.
 * Browser-safe values must use NEXT_PUBLIC_*.
 *
 * Mirror keys in Vercel Project → Settings → Environment Variables
 * for Production, Preview, and Development as needed.
 */
function optional(name: string): string | undefined {
  const value = process.env[name];
  return value && value.length > 0 ? value : undefined;
}

export const env = {
  nodeEnv: process.env.NODE_ENV ?? "development",
  appUrl: optional("NEXT_PUBLIC_APP_URL") ?? "http://localhost:3000",
  /** LLM provider for synthesis — never expose to the client. */
  llmApiKey: optional("LLM_API_KEY"),
  llmModel: optional("LLM_MODEL") ?? "gpt-4.1-mini",
  /** Optional search / crawl providers for public employer signals. */
  serpApiKey: optional("SERP_API_KEY"),
  newsApiKey: optional("NEWS_API_KEY"),
} as const;

export function envPresence() {
  return {
    NEXT_PUBLIC_APP_URL: Boolean(optional("NEXT_PUBLIC_APP_URL")),
    LLM_API_KEY: Boolean(env.llmApiKey),
    LLM_MODEL: Boolean(optional("LLM_MODEL")),
    SERP_API_KEY: Boolean(env.serpApiKey),
    NEWS_API_KEY: Boolean(env.newsApiKey),
  };
}
