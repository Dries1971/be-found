import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LandingLayout } from "@/components/layouts/LandingLayout";
import { JsonLd } from "@/components/schema/JsonLd";
import { generateBreadcrumbs, entityIds } from "@/lib/schema";
import { generatePageMetadata } from "@/lib/metadata";
import { HeroSection, FAQSection, CTASection } from "@/components/sections";
import { Section } from "@/components/agency/Section";
import { ProcessSteps } from "@/components/agency/ProcessSteps";

import type { Locale } from "@/i18n/routing";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });
  return generatePageMetadata({
    locale,
    path: "/how-we-work",
    title: t("process_meta_title"),
    description: t("process_meta_description"),
  });
}

export default async function HowWeWorkPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });
  const faq = ([1, 2, 3, 4] as const).map((n) => ({ id: `pfaq-${n}`, question: t(`pfaq_${n}_q` as const), answer: t(`pfaq_${n}_a` as const) }));

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: t("process_meta_title"),
    description: t("process_meta_description"),
    url: "https://be-found.online/how-we-work",
    step: ([1, 2, 3, 4, 5, 6, 7, 8, 9] as const).map((n) => ({
      "@type": "HowToStep",
      position: n,
      name: t(`step_${n}_name` as const),
      text: t(`step_${n}_desc` as const),
    })),
    provider: { "@id": entityIds.organization },
    breadcrumb: generateBreadcrumbs([{ name: "Home", href: "/" }, { name: t("nav_process") }]),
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
        badge={t("process_badge")}
        headline={t("process_headline")}
        headlineHighlight={t("process_highlight")}
        description={t("process_description")}
        primaryCTA={t("nav_cta")}
        primaryHref="/contact"
      />
      <Section>
        <ProcessSteps locale={locale} />
      </Section>
      <FAQSection title={t("process_faq_title")} items={faq} />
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
