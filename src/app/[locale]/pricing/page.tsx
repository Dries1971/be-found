import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LandingLayout } from "@/components/layouts/LandingLayout";
import { JsonLd } from "@/components/schema/JsonLd";
import { generateBreadcrumbs, entityIds } from "@/lib/schema";
import { generatePageMetadata } from "@/lib/metadata";
import { HeroSection, FAQSection, CTASection } from "@/components/sections";
import { Section } from "@/components/agency/Section";
import { PackageCards, formatEuro } from "@/components/agency/PackageCards";

import type { Locale } from "@/i18n/routing";

interface PageProps {
  params: Promise<{ locale: string }>;
}

/** Extras. `price: null` = priced after the inventory. Decision: MASTERPLAN.md "Prijzen tonen op de site" */
type ExtraKey = "extra_design" | "extra_migration" | "extra_inventory" | "extra_ai" | "extra_integrations";
const EXTRAS: { key: ExtraKey; price: number | null; prefix?: string }[] = [
  { key: "extra_design", price: 4500, prefix: "+" },
  { key: "extra_migration", price: 7500, prefix: "+" },
  { key: "extra_inventory", price: 1500 },
  { key: "extra_ai", price: null },
  { key: "extra_integrations", price: null },
];

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });
  return generatePageMetadata({
    locale,
    path: "/pricing",
    title: t("pricing_meta_title"),
    description: t("pricing_meta_description"),
  });
}

export default async function PricingPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });
  const faq = ([1, 2, 3, 4] as const).map((n) => ({ id: `prfaq-${n}`, question: t(`prfaq_${n}_q` as const), answer: t(`prfaq_${n}_a` as const) }));

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t("pricing_meta_title"),
    description: t("pricing_meta_description"),
    url: "https://be-found.online/pricing",
    about: { "@id": entityIds.organization },
    breadcrumb: generateBreadcrumbs([{ name: "Home", href: "/" }, { name: t("nav_pricing") }]),
  };
  const faqSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <LandingLayout>
      <JsonLd data={schema} />
      <JsonLd data={faqSchema} />
      <HeroSection
        variant="dark"
        badge={t("pricing_badge")}
        headline={t("pricing_headline")}
        headlineHighlight={t("pricing_highlight")}
        description={t("pricing_description")}
      />

      <Section>
        <PackageCards locale={locale} showExclusions />
      </Section>

      <Section title={t("extras_title")} muted>
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <ul className="divide-y divide-border rounded-[var(--radius-lg)] border border-border bg-background">
            {EXTRAS.map((extra) => (
              <li key={extra.key} className="flex flex-col gap-1 p-5 sm:flex-row sm:items-center sm:justify-between">
                <span>{t(extra.key)}</span>
                <span className="shrink-0 font-semibold">
                  {extra.price === null
                    ? t("extra_on_request")
                    : `${extra.prefix ?? ""}${formatEuro(extra.price, locale)} ${t("pkg_excl_vat")}`}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <FAQSection title={t("pricing_faq_title")} items={faq} />

      <CTASection
        variant="audit"
        headline={t("cta_headline")}
        description={t("cta_description")}
        buttonText={t("cta_button")}
        buttonHref="/contact"
      />
    </LandingLayout>
  );
}
