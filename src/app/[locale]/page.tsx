import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import {
  Layers,
  ClipboardList,
  RefreshCw,
  Rocket,
  MessageSquare,
  Search,
  Languages,
  Bot,
  ArrowRight,
} from "lucide-react";
import { Link } from "@/i18n/navigation";
import { LandingLayout } from "@/components/layouts/LandingLayout";
import { JsonLd } from "@/components/schema/JsonLd";
import { generateBreadcrumbs, entityIds } from "@/lib/schema";
import { generatePageMetadata } from "@/lib/metadata";
import { HeroSection, ServiceGrid, TeamSection, CTASection } from "@/components/sections";
import { FadeIn } from "@/components/ui/FadeIn";
import { Section } from "@/components/agency/Section";
import { PackageCards } from "@/components/agency/PackageCards";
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
    path: "/",
    title: t("home_meta_title"),
    description: t("home_meta_description"),
  });
}

export default async function Home({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });

  const homeSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t("home_meta_title"),
    description: t("home_meta_description"),
    url: "https://be-found.online",
    dateModified: "2026-12-14",
    isPartOf: { "@id": entityIds.website },
    about: { "@id": entityIds.organization },
    breadcrumb: generateBreadcrumbs([{ name: "Home" }]),
  };

  return (
    <LandingLayout>
      <JsonLd data={homeSchema} />

      <HeroSection
        variant="dark"
        badge={t("home_badge")}
        headline={t("home_headline")}
        headlineHighlight={t("home_highlight")}
        description={t("home_description")}
        primaryCTA={t("nav_cta")}
        primaryHref="/contact"
        secondaryCTA={t("home_cta_secondary")}
        secondaryHref="/cases/aelycia"
      />

      <FadeIn animation="fade-in-up">
        <ServiceGrid
          title={t("situations_title")}
          subtitle={t("situations_subtitle")}
          linkLabel={t("learn_more")}
          services={[
            { name: t("sit_1_name"), description: t("sit_1_desc"), icon: <Layers className="h-5 w-5" />, href: "/webshops/wholesale" },
            { name: t("sit_2_name"), description: t("sit_2_desc"), icon: <ClipboardList className="h-5 w-5" />, href: "/webshops/b2b" },
            { name: t("sit_3_name"), description: t("sit_3_desc"), icon: <RefreshCw className="h-5 w-5" />, href: "/webshops#migration" },
            { name: t("sit_4_name"), description: t("sit_4_desc"), icon: <Rocket className="h-5 w-5" />, href: "/webshops" },
          ]}
        />
      </FadeIn>

      {/* Main offer */}
      <Section muted>
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-wide text-gold">{t("hero_offer_badge")}</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">{t("hero_offer_title")}</h2>
          <p className="mt-4 text-lg leading-relaxed text-foreground-muted">{t("hero_offer_description")}</p>
          <Link
            href="/webshops/wholesale"
            className="mt-8 inline-flex items-center gap-2 rounded-[var(--radius-md)] bg-gold px-6 py-3 font-semibold text-midnight hover:bg-gold-hover"
          >
            {t("hero_offer_cta")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </Section>

      <Section title={t("packages_title")} subtitle={t("packages_subtitle")}>
        <PackageCards locale={locale} />
        <p className="mt-8 text-center">
          <Link href="/pricing" className="font-medium text-gold hover:underline">
            {t("packages_all")} →
          </Link>
        </p>
      </Section>

      <FadeIn animation="fade-in-up">
        <ServiceGrid
          title={t("ai_title")}
          subtitle={t("ai_subtitle")}
          services={[
            { name: t("ai_manage_name"), description: t("ai_manage_desc"), icon: <MessageSquare className="h-5 w-5" /> },
            { name: t("ai_found_name"), description: t("ai_found_desc"), icon: <Search className="h-5 w-5" /> },
            { name: t("ai_content_name"), description: t("ai_content_desc"), icon: <Languages className="h-5 w-5" /> },
            { name: t("ai_service_name"), description: t("ai_service_desc"), icon: <Bot className="h-5 w-5" /> },
          ]}
        />
      </FadeIn>

      {/* Case teaser */}
      <Section muted>
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-[var(--radius-lg)] border border-gold/40 bg-background p-8 sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-wide text-gold">{t("case_badge")}</p>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{t("case_title")}</h2>
            <p className="mt-4 leading-relaxed text-foreground-muted">{t("case_description")}</p>
            <Link href="/cases/aelycia" className="mt-6 inline-flex items-center gap-2 font-semibold text-gold hover:underline">
              {t("case_cta")} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </Section>

      <Section title={t("process_title")} subtitle={t("process_subtitle")}>
        <ProcessSteps locale={locale} limit={4} />
        <p className="mt-8 text-center">
          <Link href="/how-we-work" className="font-medium text-gold hover:underline">
            {t("process_cta")} →
          </Link>
        </p>
      </Section>

      <TeamSection
        title={t("team_title")}
        subtitle={t("team_subtitle")}
        members={[
          {
            name: "Dries de Gelder",
            role: t("team_dries_role"),
            credentials: t("team_dries_credentials"),
            linkedIn: "https://www.linkedin.com/in/driesdegelder/",
          },
          {
            name: "Joost Winnink",
            role: t("team_joost_role"),
            credentials: t("team_joost_credentials"),
          },
        ]}
      />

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
