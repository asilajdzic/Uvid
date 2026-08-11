import type { ConfidenceLevel } from "@/lib/types";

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
