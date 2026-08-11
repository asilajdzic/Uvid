import { env, envPresence } from "@/lib/env";

export const dynamic = "force-dynamic";

export async function GET() {
  const started = Date.now();

  let upstream: {
    ok: boolean;
    status?: number;
    latencyMs: number;
    error?: string;
  };

  try {
    const response = await fetch("https://httpbin.org/get", {
      cache: "no-store",
    });
    upstream = {
      ok: response.ok,
      status: response.status,
      latencyMs: Date.now() - started,
      error: response.ok ? undefined : `HTTP ${response.status}`,
    };
  } catch (error) {
    upstream = {
      ok: false,
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }

  const body = {
    ok: upstream.ok,
    service: "uvid",
    version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
    timestamp: new Date().toISOString(),
    runtime: {
      nodeEnv: env.nodeEnv,
      appUrl: env.appUrl,
    },
    upstream,
    envConfigured: envPresence(),
  };

  return Response.json(body, {
    status: body.ok ? 200 : 503,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}
