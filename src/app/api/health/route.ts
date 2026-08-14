import { env } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  return Response.json(
    {
      ok: true,
      service: "uvid",
      timestamp: new Date().toISOString(),
      host: env.onVercel ? "vercel" : "local",
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store",
      },
    },
  );
}
