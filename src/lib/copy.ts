import type { SignalOrigin, SignalSourceKind } from "@/lib/types";

export function signalOriginLabel(origin?: SignalOrigin): string {
  switch (origin) {
    case "live":
      return "Public pages";
    case "corpus":
      return "Example sources";
    case "mixed":
      return "Public pages and example sources";
    default:
      return "No public snippets yet";
  }
}

export function sourceOriginLabel(origin?: "live" | "corpus"): string {
  if (origin === "corpus") return "Example source";
  return "Public source";
}

export function sourceKindLabel(kind: SignalSourceKind): string {
  switch (kind) {
    case "wikipedia":
      return "Wikipedia";
    case "wikidata":
      return "Wikidata";
    case "news":
      return "News";
    case "forum":
      return "Forum";
    case "linkedin":
      return "LinkedIn";
    case "other":
      return "Web";
    default:
      return "Source";
  }
}

export function formatUpdated(iso?: string): string {
  if (!iso) return "today";
  const parts = iso.slice(0, 10).split("-").map(Number);
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month || !day) return iso;
  return new Date(year, month - 1, day).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Map internal synthesis failures to copy a job seeker can read. */
export function userFacingFallbackReason(reason: string): string {
  const text = reason.toLowerCase();

  if (/no public snippet/.test(text)) {
    return "No public snippets were found for this name.";
  }
  if (/quota|resource_exhausted|"code":\s*429/.test(text)) {
    return "Public sources were gathered, but we could not finish the briefing right now. Please try again in a few minutes.";
  }
  if (/timed out|timeout/.test(text)) {
    return "This briefing took too long to finish. Please try again shortly.";
  }
  if (
    /not configured|api_key|api key|no longer available|not found for api|gemini_model/.test(
      text,
    )
  ) {
    return "We could not write a briefing from the public snippets we found. Treat pay, culture, and hours as unknown for now.";
  }
  if (
    /schema|invalid json|empty response|no usable|synthesis failed/.test(text)
  ) {
    return "We gathered public snippets but could not structure them into a briefing. Unknown is safer than a guess.";
  }
  if (
    /gemini|json failed|set gemini_model|\{"error"/.test(text) ||
    reason.includes("{") ||
    reason.length > 180
  ) {
    return "We could not finish this briefing from the public snippets we found. Unknown is the honest result.";
  }

  return reason;
}
