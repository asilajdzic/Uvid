import { z } from "zod";
import type { ThemeId } from "@/lib/types";

export const confidenceSchema = z.enum(["high", "low", "unknown"]);

export const themeIdSchema = z.enum([
  "compensation",
  "culture",
  "work-life",
  "growth",
  "leadership",
  "stability",
]);

export const modelThemeSchema = z.object({
  id: themeIdSchema,
  summary: z.string().min(1).max(2000),
  confidence: confidenceSchema,
  supported: z.array(z.string().min(1).max(400)).max(8),
  thin: z.array(z.string().min(1).max(400)).max(8),
  unknown: z.array(z.string().min(1).max(400)).max(8),
  sourceIds: z.array(z.string().min(1)).max(12),
});

export const modelBriefingSchema = z.object({
  headline: z.string().min(1).max(240),
  synthesizedSummary: z.string().min(1).max(4000),
  overallConfidence: confidenceSchema,
  themes: z.array(modelThemeSchema).min(1).max(6),
  gaps: z.array(z.string().min(1).max(400)).max(8),
});

export type ModelBriefing = z.infer<typeof modelBriefingSchema>;

/** JSON Schema subset Gemini structured output accepts. */
export const geminiBriefingJsonSchema = {
  type: "object",
  required: [
    "headline",
    "synthesizedSummary",
    "overallConfidence",
    "themes",
    "gaps",
  ],
  properties: {
    headline: { type: "string" },
    synthesizedSummary: { type: "string" },
    overallConfidence: { type: "string", enum: ["high", "low", "unknown"] },
    gaps: { type: "array", items: { type: "string" } },
    themes: {
      type: "array",
      items: {
        type: "object",
        required: [
          "id",
          "summary",
          "confidence",
          "supported",
          "thin",
          "unknown",
          "sourceIds",
        ],
        properties: {
          id: {
            type: "string",
            enum: [
              "compensation",
              "culture",
              "work-life",
              "growth",
              "leadership",
              "stability",
            ],
          },
          summary: { type: "string" },
          confidence: { type: "string", enum: ["high", "low", "unknown"] },
          supported: { type: "array", items: { type: "string" } },
          thin: { type: "array", items: { type: "string" } },
          unknown: { type: "array", items: { type: "string" } },
          sourceIds: { type: "array", items: { type: "string" } },
        },
      },
    },
  },
} as const;

export const THEME_IDS: ThemeId[] = [
  "compensation",
  "culture",
  "work-life",
  "growth",
  "leadership",
  "stability",
];
