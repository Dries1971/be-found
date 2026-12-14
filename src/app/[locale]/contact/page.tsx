import { Suspense } from "react";
import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageLayout } from "@/components/layouts/PageLayout";
import { Card, CardContent } from "@/components/ui/Card";
import { LeadForm } from "@/components/agency/LeadForm";
import { JsonLd } from "@/components/schema/JsonLd";
import { generateBreadcrumbs, entityIds } from "@/lib/schema";
import { generatePageMetadata } from "@/lib/metadata";

import type { Locale } from "@/i18n/routing";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });
  return generatePageMetadata({
    locale,
    path: "/contact",
    title: t("lead_meta_title"),
    description: t("lead_meta_description"),
  });
}

export default async function ContactPage({ params }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });

  const contactSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: t("lead_meta_title"),
    url: "https://be-found.online/contact",
    mainEntity: { "@id": entityIds.organization },
    breadcrumb: generateBreadcrumbs([{ name: "Home", href: "/" }, { name: "Contact" }]),
  };

  return (
    <PageLayout narrow>
      <JsonLd data={contactSchema} />
      <header className="mb-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-wide text-gold">{t("lead_badge")}</p>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight sm:text-5xl">
          {t("lead_headline")} <span className="text-gold">{t("lead_highlight")}</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-foreground-muted">
          {t("lead_description")}
        </p>
      </header>

      <div className="grid gap-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Suspense>
            <LeadForm />
          </Suspense>
        </div>

        <aside className="space-y-6">
          <Card padding="lg">
            <CardContent className="space-y-3">
              <h2 className="text-lg font-semibold">{t("team_title")}</h2>
              <div>
                <p className="font-medium">Joost Winnink</p>
                <p className="text-sm text-foreground-muted">{t("team_joost_role")}</p>
              </div>
              <div>
                <p className="font-medium">Dries de Gelder</p>
                <p className="text-sm text-foreground-muted">{t("team_dries_role")}</p>
              </div>
              <p className="text-sm text-foreground-muted">{t("team_subtitle")}</p>
            </CardContent>
          </Card>
          <Card padding="lg">
            <CardContent className="space-y-2">
              <h2 className="text-lg font-semibold">{t("lead_direct_title")}</h2>
              <a href={`mailto:${t("lead_direct")}`} className="text-sm text-gold hover:underline">
                {t("lead_direct")}
              </a>
            </CardContent>
          </Card>
        </aside>
      </div>
    </PageLayout>
  );
}
