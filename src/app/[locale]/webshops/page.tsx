import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Layers, ClipboardList, ShoppingCart } from "lucide-react";
import { LandingLayout } from "@/components/layouts/LandingLayout";
import { JsonLd } from "@/components/schema/JsonLd";
import { generateBreadcrumbs, entityIds } from "@/lib/schema";
import { generatePageMetadata } from "@/lib/metadata";
import { HeroSection, ServiceGrid, ComparisonTable, CTASection } from "@/components/sections";
import { Section } from "@/components/agency/Section";
import { PackageCards } from "@/components/agency/PackageCards";

import type { Locale } from "@/i18n/routing";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });
  return generatePageMetadata({
    locale,
    path: "/webshops",
    title: t("webshops_meta_title"),
    description: t("webshops_meta_description"),
    ogType: "service",
  });
}

export default async function WebshopsPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });

  const schema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: t("webshops_meta_title"),
    description: t("webshops_meta_description"),
    url: "https://be-found.online/webshops",
    provider: { "@id": entityIds.organization },
    serviceType: "E-commerce development",
    areaServed: "Europe",
    offers: [
      { "@type": "Offer", name: t("pkg_webshop_name"), price: 12500, priceCurrency: "EUR" },
      { "@type": "Offer", name: t("pkg_wholesale_name"), price: 24500, priceCurrency: "EUR" },
      { "@type": "Offer", name: t("pkg_b2b_name"), price: 19500, priceCurrency: "EUR" },
    ],
    breadcrumb: generateBreadcrumbs([{ name: "Home", href: "/" }, { name: t("nav_webshops") }]),
  };

  return (
    <LandingLayout>
      <JsonLd data={schema} />
      <HeroSection
        variant="dark"
        badge={t("webshops_badge")}
        headline={t("webshops_headline")}
        headlineHighlight={t("webshops_highlight")}
        description={t("webshops_description")}
        primaryCTA={t("nav_cta")}
        primaryHref="/contact?project=webshop"
        secondaryCTA={t("nav_pricing")}
        secondaryHref="/pricing"
      />

      <ServiceGrid
        title={t("webshops_types_title")}
        linkLabel={t("learn_more")}
        services={[
          { name: t("pkg_wholesale_name"), description: t("sit_1_desc"), icon: <Layers className="h-5 w-5" />, href: "/webshops/wholesale" },
          { name: t("pkg_b2b_name"), description: t("sit_2_desc"), icon: <ClipboardList className="h-5 w-5" />, href: "/webshops/b2b" },
          { name: t("pkg_webshop_name"), description: t("sit_4_desc"), icon: <ShoppingCart className="h-5 w-5" /> },
        ]}
      />

      <Section title={t("packages_title")} subtitle={t("packages_subtitle")} muted>
        <PackageCards locale={locale} />
      </Section>

      <ComparisonTable
        title={t("webshops_stack_title")}
        subtitle={t("webshops_stack_subtitle")}
        columns={["", "Medusa.js + Payload", "Shopify", "WooCommerce"]}
        highlightColumn={1}
        rows={[
          { label: t("stack_row_source"), values: [t("stack_val_open"), t("stack_val_closed"), t("stack_val_open")] },
          { label: t("stack_row_license"), values: [t("stack_val_none"), t("stack_val_monthly"), t("stack_val_none")] },
          { label: t("stack_row_fees"), values: [t("stack_val_none"), t("stack_val_shopify_fees"), t("stack_val_none")] },
          { label: t("stack_row_custom"), values: [t("stack_val_full"), t("stack_val_apps"), t("stack_val_plugins")] },
        ]}
      />

      <Section muted>
        <div id="migration" className="mx-auto max-w-3xl scroll-mt-24 px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight">{t("migration_title")}</h2>
          <p className="mt-4 text-lg leading-relaxed text-foreground-muted">{t("migration_description")}</p>
        </div>
      </Section>

      <CTASection
        variant="audit"
        headline={t("cta_headline")}
        description={t("cta_description")}
        buttonText={t("cta_button")}
        buttonHref="/contact?project=webshop"
      />
    </LandingLayout>
  );
}
