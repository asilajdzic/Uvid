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

/** Current Flash IDs. Never include gemini-2.5-* — Google blocks those for new API keys. */
const CURRENT_FLASH_MODELS = [
  "gemini-3.7-flash",
  "gemini-3.5-flash-lite",
  "gemini-flash-lite-latest",
  "gemini-3.1-flash-lite",
  "gemini-3.6-flash",
  "gemini-3.5-flash",
  "gemini-flash-latest",
];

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

How to use sources:
- Unofficial public talk is VALID for compensation, culture, and work-life. Reddit comments, forums, indexed Facebook posts, Posao.ba ads, and Plata.ba pages do NOT have to be official. Cite them. Do not set those themes to unknown just because the source is Reddit.
- If a snippet mentions plata, BAM/KM, sati, smjena, or godišnji odmor for this employer, that theme MUST get the source id and a thin[] or supported[] claim. Unknown is only allowed when no snippet discusses that theme at all.
- Plata.ba is first-class for compensation. Quote BAM figures only if they appear. Role/market averages (not this employer) go in thin[].
- Posao.ba and MojPosao.ba job ads are valid for hiring, listed benefits, locations, and hours.
- Reddit comments (reddit-...) are first-class for pay, hours, and leave. Quote what people said. One comment = thin / low confidence. Several agreeing comments can stay low. Ignore product chatter (minoxidil, lijekovi) that is not about working there.
- Wikipedia and Wikidata are for what the company is (CEO, founded, HQ, employees, products). They are NOT required for pay/culture/hours, and they are not a reason to ignore Reddit.
- Never invent salaries, Glassdoor/Indeed reviews, or star ratings. overallConfidence can be "low" when evidence is only forum talk. That is honest, not a failure.

Company: ${input.companyName}

Sources:
${sourceBlock || "(none)"}`;

    const models = unique([env.geminiModel, ...CURRENT_FLASH_MODELS]);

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
            20000,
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
          if (isUnavailableModel(error) || isQuotaError(error)) break;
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
    return "This Gemini model is not available for new API keys. Set GEMINI_MODEL to gemini-3.7-flash or gemini-3.5-flash-lite.";
  }
  if (isQuotaError(error)) {
    return "Gemini quota exceeded. Try GEMINI_MODEL=gemini-3.5-flash-lite, or wait and retry.";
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

function isQuotaError(error: unknown): boolean {
  const text = error instanceof Error ? error.message : String(error);
  return /exceeded your current quota|RESOURCE_EXHAUSTED|"code":\s*429/i.test(
    text,
  );
}
