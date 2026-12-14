import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Gem, MousePointerClick, Store, Truck, CreditCard, FileText, MessageSquare, Pin, Gauge } from "lucide-react";
import { LandingLayout } from "@/components/layouts/LandingLayout";
import { JsonLd } from "@/components/schema/JsonLd";
import { generateBreadcrumbs, entityIds } from "@/lib/schema";
import { generatePageMetadata } from "@/lib/metadata";
import { HeroSection, ServiceGrid, CTASection } from "@/components/sections";
import { Section } from "@/components/agency/Section";

import type { Locale } from "@/i18n/routing";

interface PageProps {
  params: Promise<{ locale: string }>;
}

const BUILT = [
  [1, Gem],
  [2, MousePointerClick],
  [3, Store],
  [4, Truck],
  [5, CreditCard],
  [6, FileText],
  [7, MessageSquare],
  [8, Pin],
  [9, Gauge],
] as const;
const STACK = ["Medusa.js", "Payload CMS", "Next.js", "Cloudinary", "Stripe", "PostgreSQL", "Railway (EU)"];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });
  return generatePageMetadata({
    locale,
    path: "/cases/aelycia",
    title: t("case_meta_title"),
    description: t("case_meta_description"),
  });
}

export default async function AelyciaCasePage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: t("case_meta_title"),
    description: t("case_meta_description"),
    url: "https://be-found.online/cases/aelycia",
    dateModified: "2026-12-14",
    author: { "@id": entityIds.organization },
    publisher: { "@id": entityIds.organization },
    about: { "@type": "WebSite", name: "Ælycia", url: "https://www.aelycia.com" },
    breadcrumb: generateBreadcrumbs([{ name: "Home", href: "/" }, { name: t("nav_case") }]),
  };

  return (
    <LandingLayout>
      <JsonLd data={schema} />
      <HeroSection
        variant="dark"
        badge={t("casepage_badge")}
        headline={t("casepage_headline")}
        headlineHighlight={t("casepage_highlight")}
        description={t("casepage_description")}
        primaryCTA={t("nav_cta")}
        primaryHref="/contact?project=wholesale"
        secondaryCTA={t("casepage_visit")}
        secondaryHref="https://www.aelycia.com"
      />

      <Section title={t("casepage_challenge_title")}>
        <p className="mx-auto max-w-3xl px-4 text-lg leading-relaxed text-foreground-muted sm:px-6">
          {t("casepage_challenge")}
        </p>
      </Section>

      <ServiceGrid
        title={t("casepage_built_title")}
        services={BUILT.map(([n, Icon]) => ({
          name: t(`cb_${n}_name` as const),
          description: t(`cb_${n}_desc` as const),
          icon: <Icon className="h-5 w-5" />,
        }))}
      />

      <Section title={t("casepage_stack_title")} muted>
        <ul className="mx-auto flex max-w-3xl flex-wrap justify-center gap-3 px-4">
          {STACK.map((s) => (
            <li key={s} className="rounded-full border border-border bg-background px-4 py-2 text-sm font-medium">
              {s}
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-8 max-w-2xl px-4 text-center text-sm text-foreground-muted">
          {t("casepage_design_note")}
        </p>
      </Section>

      <CTASection
        variant="audit"
        headline={t("cta_headline")}
        description={t("cta_description")}
        buttonText={t("cta_button")}
        buttonHref="/contact?project=wholesale"
      />
    </LandingLayout>
  );
}
