import { env } from "@/lib/env";
import {
  geminiBriefingJsonSchema,
  modelBriefingSchema,
  type ModelBriefing,
} from "@/lib/synthesis/schema";
import type { PublicSignal } from "@/lib/types";

export class SynthesisError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SynthesisError";
  }
}

/**
 * Free-tier quotas are per model ID (AI Studio: RPM / TPM / RPD).
 * Gemini cannot pick "whatever still has quota" — we walk IDs that actually
 * have remaining daily requests and skip image/TTS/embedding/agent SKUs.
 *
 * 3.5 / 3.6 / 3.7 Flash are 5 RPM and 20 RPD; once RPD is spent, probing
 * them only 429s. Lites are 15 RPM / 500 RPD.
 */
const AUTO_POOL = [
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-3-flash",
  "gemini-2.5-flash-lite",
] as const;

/** Models already 429'd in this process — skip so we do not burn leftover quota probing. */
const quotaExhausted = new Set<string>();

export function freeTierModelPool(configured?: string): string[] {
  const pool = [...AUTO_POOL];
  const pinned = configured?.trim();
  if (!pinned || pinned === "auto") {
    return pool.filter((model) => !quotaExhausted.has(model));
  }
  return unique([pinned, ...pool]).filter((model) => !quotaExhausted.has(model));
}

type GeminiResponse = {
  text?: string;
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
};

export async function requestGeminiBriefing(input: {
  companyName: string;
  signals: PublicSignal[];
}): Promise<ModelBriefing> {
  if (!env.geminiApiKey) {
    throw new SynthesisError("GEMINI_API_KEY is not configured");
  }

  try {
    const { GoogleGenAI } = await import("@google/genai");
    const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });

    const sourceBlock = input.signals
      .map(
        (signal) =>
          `[${signal.id}] (${signal.kind}, ${signal.origin}) ${signal.title}\n${signal.snippet}`,
      )
      .join("\n\n");

    const prompt = `You write a briefing for someone deciding whether to work at this company.
Return JSON only. Fill ALL six themes: compensation, culture, work-life, growth, leadership, stability.

The reader cares most about pay, workplace culture, and work-life balance. Lead the headline and synthesizedSummary with those three. Leadership, growth, and stability are secondary context.

How to write the findings (this is the product):
- synthesizedSummary must recount what the snippets actually say: quoted pay figures, and whether comments were positive, negative, or mixed. Do not write "pay was mentioned" or "there is some discussion" without the figure or the experience.
- Each theme summary must include the concrete finding from its sources (e.g. "1500 maraka", "teško upasti", "20 dana godišnjeg"). Paraphrase only after quoting.
- thin[] and supported[] are short quotes or close paraphrases of the snippet, including numbers. They are shown to the reader.

How to use sources:
- Unofficial public talk is VALID for compensation, culture, and work-life. Reddit comments, forums, indexed Facebook posts, Posao.ba ads, and Plata.ba pages do NOT have to be official. Cite them. Do not set those themes to unknown just because the source is Reddit.
- If a snippet mentions plata, BAM/KM, sati, smjena, or godišnji odmor for this employer, that theme MUST get the source id and a thin[] or supported[] claim. Unknown is only allowed when no snippet discusses that theme at all.
- Plata.ba is first-class for compensation. Quote BAM figures only if they appear. Role/market averages (not this employer) go in thin[].
- Posao.ba and MojPosao.ba job ads are valid for hiring, listed benefits, locations, and hours.
- Reddit comments (reddit-...) are first-class for pay, hours, and leave. Quote what people said. One comment = thin / low confidence. Several agreeing comments can stay low. Ignore product chatter (minoxidil, lijekovi) that is not about working there.
- Wikipedia and Wikidata are for what the company is (CEO, founded, HQ, employees, products). They are NOT required for pay/culture/hours, and they are not a reason to ignore Reddit.
- Never invent salaries, Glassdoor/Indeed reviews, or star ratings.
- Confidence is visual, not a score: "high" (sharp edges) is ONLY allowed when 3 or more independent sources agree. One Reddit comment or a Wikipedia stub is "low" or "unknown", never "high".
- 0 sources for a theme → confidence MUST be "unknown". 1–2 sources → "low". overallConfidence follows pay, culture, and hours — not encyclopedia facts about what the company sells.

Company: ${input.companyName}

Sources:
${sourceBlock || "(none)"}`;

    const models = freeTierModelPool(env.geminiModel).slice(
      0,
      env.onVercel ? 2 : 4,
    );
    const geminiTimeoutMs = env.onVercel ? 8000 : 20000;

    let lastError = "Gemini returned no usable response";

    for (const model of models) {
      for (const useSchema of [true, false]) {
        try {
          const response = (await withTimeout(
            ai.models.generateContent({
              model,
              contents: prompt,
              config: useSchema
                ? {
                    temperature: 0.2,
                    responseMimeType: "application/json",
                    responseJsonSchema: geminiBriefingJsonSchema,
                  }
                : {
                    temperature: 0.2,
                    responseMimeType: "application/json",
                  },
            }),
            geminiTimeoutMs,
          )) as GeminiResponse;

          const text = extractText(response);
          if (!text) {
            lastError = "Gemini returned an empty response";
            continue;
          }

          const parsed = parseJson(text);
          const briefing = modelBriefingSchema.safeParse(parsed);
          if (!briefing.success) {
            lastError = "Gemini JSON failed schema validation";
            continue;
          }

          const allowedIds = new Set(input.signals.map((signal) => signal.id));
          const cleanedThemes = briefing.data.themes.map((theme) => ({
            ...theme,
            sourceIds: theme.sourceIds.filter((id) => allowedIds.has(id)),
          }));

          return { ...briefing.data, themes: cleanedThemes };
        } catch (error) {
          lastError = sanitizeError(error);
          if (isQuotaError(error)) {
            quotaExhausted.add(model);
            break;
          }
          if (isUnavailableModel(error) || isTimeoutError(error)) {
            break;
          }
        }
      }
    }

    throw new SynthesisError(lastError);
  } catch (error) {
    if (error instanceof SynthesisError) throw error;
    throw new SynthesisError(sanitizeError(error));
  }
}

function extractText(response: GeminiResponse): string {
  try {
    if (typeof response.text === "string" && response.text.trim()) {
      return response.text;
    }
  } catch {
    // Some SDK builds throw if candidates are blocked.
  }
  return (
    response.candidates?.[0]?.content?.parts
      ?.map((part) => part.text ?? "")
      .join("")
      .trim() ?? ""
  );
}

function parseJson(text: string): unknown {
  const trimmed = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    throw new SynthesisError("Gemini returned invalid JSON");
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new SynthesisError("Gemini timed out"));
    }, ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function unique(values: string[]) {
  return [...new Set(values.filter(Boolean))];
}

function sanitizeError(error: unknown): string {
  const raw = error instanceof Error ? error.message : "Synthesis failed";
  const cleaned = raw.replace(/key[-=:].{6,}/gi, "key=[redacted]");
  const message = apiErrorMessage(cleaned) ?? cleaned;

  if (isUnavailableModel(error)) {
    return "This Gemini model is not available for new API keys. Set GEMINI_MODEL to gemini-3.5-flash-lite.";
  }
  if (isQuotaError(error)) {
    return "Gemini quota exceeded on every free-tier model we tried. Wait for the daily reset, or retry later.";
  }

  return message.slice(0, 180);
}

function apiErrorMessage(raw: string): string | undefined {
  const jsonStart = raw.indexOf("{");
  if (jsonStart === -1) return undefined;
  try {
    const parsed = JSON.parse(raw.slice(jsonStart)) as {
      error?: { message?: string };
    };
    return parsed.error?.message;
  } catch {
    return undefined;
  }
}

function isUnavailableModel(error: unknown): boolean {
  const text = error instanceof Error ? error.message : String(error);
  return /no longer available|is not found for API version|"code":\s*404/i.test(
    text,
  );
}

function isTimeoutError(error: unknown): boolean {
  const text = error instanceof Error ? error.message : String(error);
  return /timed out/i.test(text);
}

function isQuotaError(error: unknown): boolean {
  const text = error instanceof Error ? error.message : String(error);
  return /exceeded your current quota|RESOURCE_EXHAUSTED|"code":\s*429/i.test(
    text,
  );
}
