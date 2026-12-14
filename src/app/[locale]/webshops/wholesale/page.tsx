import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { generatePageMetadata } from "@/lib/metadata";
import { OfferPage } from "@/components/agency/OfferPage";

import type { Locale } from "@/i18n/routing";

interface PageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });
  return generatePageMetadata({
    locale,
    path: "/webshops/wholesale",
    title: t("wholesale_meta_title"),
    description: t("wholesale_meta_description"),
    ogType: "service",
  });
}

export default async function Page({ params }: PageProps) {
  const { locale } = await params;
  return <OfferPage offer="wholesale" locale={locale} />;
}
