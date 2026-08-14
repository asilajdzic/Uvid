import type { Metadata } from "next";
import { DM_Sans, Source_Serif_4, Geist } from "next/font/google";
import { SiteFooter, SiteHeader } from "@/components/site-chrome";
import "./globals.css";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

const uiSans = DM_Sans({
  variable: "--font-ui",
  subsets: ["latin"],
  display: "swap",
});

const editorialSerif = Source_Serif_4({
  variable: "--font-editorial",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Uvid — pay, culture, and work-life",
    template: "%s · Uvid",
  },
  description:
    "Search a company before you apply. Uvid synthesizes public signals about compensation, culture, and work-life into a confidence-scored, source-cited briefing.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={cn(
        "h-full antialiased",
        uiSans.variable,
        editorialSerif.variable,
        geist.variable,
      )}
    >
      <body className="flex min-h-full flex-col bg-paper text-ink">
        <a
          href="#main"
          className="prose-system sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper-raised focus:px-3 focus:py-2 focus:text-sm focus:text-ink focus:outline-none focus:ring-2 focus:ring-verified"
        >
          Skip to content
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
