import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { BookOpen, Tags, Filter, Mail, Boxes, MessageSquare, Zap, History, Receipt, Plug } from "lucide-react";
import type { ReactNode } from "react";
import { LandingLayout } from "@/components/layouts/LandingLayout";
import { JsonLd } from "@/components/schema/JsonLd";
import { generateBreadcrumbs, entityIds } from "@/lib/schema";
import { HeroSection, ServiceGrid, CTASection } from "@/components/sections";
import { Section } from "@/components/agency/Section";
import { PackageCards } from "@/components/agency/PackageCards";

type Offer = "wholesale" | "b2b";

const ITEM_NUMBERS = [1, 2, 3, 4, 5, 6] as const;

const CONFIG: Record<Offer, { price: number; path: string; icons: ReactNode[] }> = {
  wholesale: {
    price: 24500,
    path: "/webshops/wholesale",
    icons: [BookOpen, Tags, Filter, Mail, Boxes, MessageSquare].map((Icon, i) => <Icon key={i} className="h-5 w-5" />),
  },
  b2b: {
    price: 19500,
    path: "/webshops/b2b",
    icons: [Tags, Zap, History, Receipt, Plug, MessageSquare].map((Icon, i) => <Icon key={i} className="h-5 w-5" />),
  },
};

/** Landing page for one of the two B2B-oriented offers. Copy lives in `agency.<offer>_*`. */
export async function OfferPage({ offer, locale }: { offer: Offer; locale: string }) {
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });
  const cfg = CONFIG[offer];

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t(`${offer}_meta_title` as const),
    description: t(`${offer}_meta_description` as const),
    url: `https://be-found.online${cfg.path}`,
    provider: { "@id": entityIds.organization },
    areaServed: "Europe",
    offers: { "@type": "Offer", price: cfg.price, priceCurrency: "EUR" },
    breadcrumb: generateBreadcrumbs([
      { name: "Home", href: "/" },
      { name: t("nav_webshops"), href: "/webshops" },
      { name: t(`${offer}_badge` as const) },
    ]),
  };

  return (
    <LandingLayout>
      <JsonLd data={schema} />
      <HeroSection
        variant="dark"
        badge={t(`${offer}_badge` as const)}
        headline={t(`${offer}_headline` as const)}
        headlineHighlight={t(`${offer}_highlight` as const)}
        description={t(`${offer}_description` as const)}
        primaryCTA={t("nav_cta")}
        primaryHref={`/contact?project=${offer}`}
        secondaryCTA={t("case_cta")}
        secondaryHref="/cases/aelycia"
      />

      <ServiceGrid
        title={t(`${offer}_how_title` as const)}
        services={ITEM_NUMBERS.map((n, i) => ({
          name: offer === "wholesale" ? t(`wh_${n}_name` as const) : t(`b2b_${n}_name` as const),
          description: offer === "wholesale" ? t(`wh_${n}_desc` as const) : t(`b2b_${n}_desc` as const),
          icon: cfg.icons[i],
        }))}
      />

      <Section muted>
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-[var(--radius-lg)] border border-gold/40 bg-background p-8">
            <p className="text-sm font-semibold uppercase tracking-wide text-gold">{t("case_badge")}</p>
            <h2 className="mt-2 text-2xl font-bold">{t("case_title")}</h2>
            <p className="mt-3 leading-relaxed text-foreground-muted">{t("case_description")}</p>
          </div>
        </div>
      </Section>

      <Section title={t("packages_title")} subtitle={t("packages_subtitle")}>
        <PackageCards locale={locale} />
      </Section>

      <CTASection
        variant="audit"
        headline={t("cta_headline")}
        description={t("cta_description")}
        buttonText={t("cta_button")}
        buttonHref={`/contact?project=${offer}`}
      />
    </LandingLayout>
  );
}
