import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

function loadEnvLocal() {
  const envPath = join(dirname(fileURLToPath(import.meta.url)), "..", ".env.local");
  const raw = readFileSync(envPath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq);
    let value = trimmed.slice(eq + 1);
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    process.env[key] = value;
  }
}

loadEnvLocal();

const apiKey = process.env.GEMINI_API_KEY ?? "";
const model = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

console.log("key_present", apiKey.length > 8);
console.log("key_prefix", apiKey.slice(0, 4));
console.log("model", model);

if (!apiKey) {
  console.log("status", "error");
  console.log("message", "GEMINI_API_KEY is empty");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

try {
  const response = await ai.models.generateContent({
    model,
    contents:
      'Return JSON {"ok": true, "company": "Northwind Labs"} and nothing else.',
    config: {
      temperature: 0,
      responseMimeType: "application/json",
      responseJsonSchema: {
        type: "object",
        additionalProperties: false,
        required: ["ok", "company"],
        properties: {
          ok: { type: "boolean" },
          company: { type: "string" },
        },
      },
    },
  });
  console.log("status", "ok");
  console.log("text", response.text);
} catch (error) {
  console.log("status", "error");
  console.log("message", error instanceof Error ? error.message : "unknown");
  process.exitCode = 1;
}
