import type { ConfidenceLevel } from "@/lib/types";

/** Sharp / high-confidence treatment needs several independent sources. */
export const HIGH_CONFIDENCE_MIN_SOURCES = 3;

export function clampConfidence(
  level: ConfidenceLevel,
  sourceCount: number,
): ConfidenceLevel {
  if (sourceCount <= 0) return "unknown";
  if (sourceCount < HIGH_CONFIDENCE_MIN_SOURCES && level === "high") {
    return "low";
  }
  return level;
}

export function strongerConfidence(
  a: ConfidenceLevel,
  b: ConfidenceLevel,
): ConfidenceLevel {
  const rank = { unknown: 0, low: 1, high: 2 } as const;
  return rank[a] >= rank[b] ? a : b;
}

export function confidenceLabel(level: ConfidenceLevel): string {
  switch (level) {
    case "high":
      return "Well supported";
    case "low":
      return "Thin evidence";
    case "unknown":
      return "Unknown";
  }
}

export function confidenceClass(level: ConfidenceLevel): string {
  switch (level) {
    case "high":
      return "confidence-high";
    case "low":
      return "confidence-low";
    case "unknown":
      return "confidence-unknown";
  }
}

export function confidenceAccent(level: ConfidenceLevel): string {
  switch (level) {
    case "high":
      return "text-verified";
    case "low":
      return "text-gap";
    case "unknown":
      return "text-ink-faint";
  }
}
