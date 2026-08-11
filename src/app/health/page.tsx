import type { Metadata } from "next";
import { env, envPresence } from "@/lib/env";

export const metadata: Metadata = {
  title: "Health",
};

export const dynamic = "force-dynamic";

type HealthPayload = {
  ok: boolean;
  service: string;
  version: string;
  timestamp: string;
  runtime: {
    nodeEnv: string;
    appUrl: string;
  };
  upstream: {
    httpbin: {
      ok: boolean;
      status?: number;
      origin?: string;
      latencyMs: number;
      error?: string;
    };
  };
  envConfigured: ReturnType<typeof envPresence>;
};

async function fetchHealth(): Promise<HealthPayload> {
  const started = Date.now();
  let httpbin: HealthPayload["upstream"]["httpbin"];

  try {
    const response = await fetch("https://httpbin.org/get", {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    const latencyMs = Date.now() - started;

    if (!response.ok) {
      httpbin = {
        ok: false,
        status: response.status,
        latencyMs,
        error: `HTTP ${response.status}`,
      };
    } else {
      const data = (await response.json()) as { origin?: string };
      httpbin = {
        ok: true,
        status: response.status,
        origin: data.origin,
        latencyMs,
      };
    }
  } catch (error) {
    httpbin = {
      ok: false,
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message : "Unknown fetch error",
    };
  }

  return {
    ok: httpbin.ok,
    service: "uvid",
    version: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "local",
    timestamp: new Date().toISOString(),
    runtime: {
      nodeEnv: env.nodeEnv,
      appUrl: env.appUrl,
    },
    upstream: { httpbin },
    envConfigured: envPresence(),
  };
}

export default async function HealthPage() {
  const health = await fetchHealth();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
      <p className="prose-system text-xs font-medium uppercase tracking-[0.14em] text-ink-faint">
        Operational
      </p>
      <h1 className="mt-3 font-serif text-4xl tracking-tight text-ink">Health</h1>
      <p className="prose-system mt-3 text-ink-muted">
        Server Component that fetches a live upstream probe and renders the
        response. Use this to confirm preview deployments and runtime wiring.
      </p>

      <div
        className={`prose-system mt-8 border px-4 py-3 text-sm ${
          health.ok
            ? "border-verified/40 bg-verified-soft text-verified"
            : "border-gap/40 bg-gap-soft text-gap"
        }`}
      >
        {health.ok ? "All checks passed" : "Degraded — upstream probe failed"}
      </div>

      <dl className="prose-system mt-8 grid gap-4 sm:grid-cols-2">
        <Stat label="Service" value={health.service} />
        <Stat label="Build / version" value={health.version} />
        <Stat label="Checked at" value={health.timestamp} />
        <Stat label="NODE_ENV" value={health.runtime.nodeEnv} />
        <Stat label="App URL" value={health.runtime.appUrl} />
        <Stat
          label="httpbin latency"
          value={`${health.upstream.httpbin.latencyMs} ms`}
        />
        <Stat
          label="httpbin status"
          value={
            health.upstream.httpbin.status
              ? String(health.upstream.httpbin.status)
              : health.upstream.httpbin.error ?? "n/a"
          }
        />
        <Stat
          label="httpbin origin"
          value={health.upstream.httpbin.origin ?? "—"}
        />
      </dl>

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-ink">Environment presence</h2>
        <p className="prose-system mt-2 text-sm text-ink-muted">
          Values are not shown — only whether each key is set in this runtime.
        </p>
        <ul className="prose-system mt-4 divide-y divide-edge border border-edge bg-paper-raised">
          {Object.entries(health.envConfigured).map(([key, present]) => (
            <li
              key={key}
              className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
            >
              <code className="text-ink">{key}</code>
              <span className={present ? "text-verified" : "text-ink-faint"}>
                {present ? "configured" : "missing"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-ink">Raw payload</h2>
        <pre className="prose-system mt-4 overflow-x-auto border border-edge bg-paper-sunken p-4 text-xs leading-relaxed text-ink-muted">
          {JSON.stringify(health, null, 2)}
        </pre>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-edge bg-paper-raised px-4 py-3">
      <dt className="text-xs uppercase tracking-wide text-ink-faint">{label}</dt>
      <dd className="mt-1 break-all text-sm text-ink">{value}</dd>
    </div>
  );
}
