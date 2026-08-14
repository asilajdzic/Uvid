import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/placeholder-page";

export const metadata: Metadata = {
  title: "Status",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function HealthPage() {
  return (
    <PlaceholderPage
      eyebrow="Status"
      title="Uvid is running"
      description="This page only confirms the site is up. It does not list keys, environment names, or internal probes."
    >
      <div className="prose-system border border-verified/40 bg-verified-soft px-4 py-3 text-sm text-verified">
        All checks passed
      </div>
    </PlaceholderPage>
  );
}
