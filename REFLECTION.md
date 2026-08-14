# Reflection

## What was hardest?

Getting **pay, culture, and hours** to show up for Bosnian employers. English Wikipedia and Wikidata describe what a company is, not what it is like to work there. Gemini then treated encyclopedia pages as “real” and Reddit as not worth citing, so compensation and work-life showed empty even when comments about plata were in the pile. Search had the same problem: querying Wikidata in English returned nothing useful for BH Telecom or Bosnalijek. The hard part was not drawing a confidence card — it was admitting unofficial public talk is the actual evidence, then wiring gather + prompt + post-processing so the UI does not lie.

## What would I do differently?

I would start with **Bosnian queries and fail-closed synthesis**, not a generic English employer-intel scaffold. I would also pin a current Gemini Flash model on day one and keep a lite fallback; burning time on `gemini-2.5-flash` 404s for new API keys was avoidable. I would write component tests next to the APG playground instead of only testing lib helpers. And I would treat production as part of the loop: the live URL lagged local work, so a grader would have seen a placeholder About page and a missing LLM key.

## What surprised me?

That **unknown is the product**. I expected the fight to be “get more data.” The surprising part was that a single Reddit comment is still worth showing as thin evidence, and that hiding Gemini’s JSON error from the job seeker matters as much as fetching the comment. Sparse data that stays sparse is more honest than a fake score — and it is harder to build, because every layer (model, cache, UI aperture) wants to look complete.
