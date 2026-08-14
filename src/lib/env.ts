import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { loadEnvConfig } from "@next/env";

/**
 * Next.js only reliably inlines env vars written as process.env.LITERAL_NAME.
 * We also load .env.local ourselves so a running dev server picks the key up
 * even if Turbopack started before the file was saved.
 */
function present(value: string | undefined): string | undefined {
  const trimmed = value?.trim().replace(/^["']|["']$/g, "");
  return trimmed && trimmed.length > 0 ? trimmed : undefined;
}

function applyEnvFile(filePath: string) {
  if (!existsSync(filePath)) return;
  const raw = readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = present(trimmed.slice(eq + 1));
    if (!key || !value) continue;
    if (!present(process.env[key])) {
      process.env[key] = value;
    }
  }
}

let loaded = false;
function loadLocalEnv() {
  if (loaded) return;
  loaded = true;
  if (process.env.VITEST === "true" || process.env.NODE_ENV === "test") {
    return;
  }
  const dir = process.cwd();
  loadEnvConfig(dir, process.env.NODE_ENV !== "production", undefined, true);
  applyEnvFile(join(dir, ".env.local"));
  applyEnvFile(join(dir, ".env"));
}

loadLocalEnv();

export const env = {
  get nodeEnv() {
    return process.env.NODE_ENV ?? "development";
  },
  get appUrl() {
    return present(process.env.NEXT_PUBLIC_APP_URL) ?? "http://localhost:3000";
  },
  get geminiApiKey() {
    loadLocalEnv();
    return present(process.env.GEMINI_API_KEY);
  },
  get geminiModel() {
    return present(process.env.GEMINI_MODEL) ?? "gemini-3.5-flash-lite";
  },
  get newsApiKey() {
    return present(process.env.NEWS_API_KEY);
  },
  get onVercel() {
    return Boolean(process.env.VERCEL);
  },
};

export function envPresence() {
  loadLocalEnv();
  return {
    NEXT_PUBLIC_APP_URL: Boolean(present(process.env.NEXT_PUBLIC_APP_URL)),
    GEMINI_API_KEY: Boolean(present(process.env.GEMINI_API_KEY)),
    GEMINI_MODEL: Boolean(present(process.env.GEMINI_MODEL)),
    NEWS_API_KEY: Boolean(present(process.env.NEWS_API_KEY)),
  };
}
