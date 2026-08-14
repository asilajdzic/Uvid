import type { Metadata } from "next";
import Link from "next/link";
import { PlaceholderPage } from "@/components/placeholder-page";
import { ConfidenceCard } from "@/components/ui/confidence-card";
import { getCompanyBriefing } from "@/lib/synthesis/briefing";
import type { ThemeId } from "@/lib/types";
import { Tabs } from "@playground/Tabs";

type Props = PageProps<"/company/[slug]/themes/[theme]">;

export const maxDuration = 180;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { theme } = await params;
  return { title: `Theme · ${theme}` };
}

export default async function ThemeDetailPage({ params }: Props) {
  const { slug, theme: themeId } = await params;
  const briefing = await getCompanyBriefing(slug);
  const theme = briefing.themes.find((item) => item.id === (themeId as ThemeId));

  return (
    <PlaceholderPage
      eyebrow="Theme"
      title={theme?.title ?? "Theme"}
      description="Supported claims, thin signals, and unknowns — written for someone deciding whether to work here."
    >
      <p className="prose-system text-sm text-ink-muted">
        <Link
          href={`/company/${slug}`}
          className="underline-offset-2 hover:underline"
        >
          ← Back to briefing
        </Link>
      </p>
      {theme ? (
        <div className="space-y-4">
          <ConfidenceCard
            title={theme.title}
            confidence={theme.confidence}
            sourceCount={theme.sourceCount}
            sourceCapacity={theme.sourceCapacity}
          >
            <p>{theme.summary}</p>
          </ConfidenceCard>
          <Tabs
            label={`${theme.title} evidence`}
            items={[
              {
                id: "supported",
                label: "Supported",
                panel: <ItemList items={theme.supported} empty="None listed" />,
              },
              {
                id: "thin",
                label: "Thin",
                panel: <ItemList items={theme.thin} empty="None listed" />,
              },
              {
                id: "unknown",
                label: "Unknown",
                panel: <ItemList items={theme.unknown} empty="None listed" />,
              },
            ]}
          />
        </div>
      ) : (
        <p className="prose-system text-ink-muted">
          This theme is not available for this company.
        </p>
      )}
    </PlaceholderPage>
  );
}

function ItemList({ items, empty }: { items: string[]; empty: string }) {
  if (items.length === 0) {
    return <p className="text-ink-faint">{empty}</p>;
  }
  return (
    <ul className="list-disc space-y-2 pl-5 text-ink-muted">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
