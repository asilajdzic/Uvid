# Reflection

## What was hardest?

The AI web search. I wanted the app to look things up so a job seeker would not have to. A lot of the time I did not know if Gemini’s free tier was blocking me, or if the data was just missing. Empty cards, errors, and weak results on Vercel all looked the same.

It is also hard to get this data in Bosnia. You usually need someone who works at the company. If they are not close to you, they will not tell you. Companies keep pay and hours to themselves. So a lot of what I was searching for is not on the web at all.

## What would I do differently?

I would look at _why_ there is a problem before I try to fix it. I jump into a solution too fast. Next time I would slow down, understand the real issue, and only then start building.

## What surprised me?

That the same app was not the same on my laptop and on Vercel. Local search found more because it had time. On Vercel the function often died at 30 seconds, sometimes before it even finished calling the APIs. To survive that, the code fetched less on purpose: fewer Reddit and web lookups, shorter Gemini waits. I thought production was broken or out of quota. A lot of the time it was just the time limit, and the shortcuts we added to stay under it.
