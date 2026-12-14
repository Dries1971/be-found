import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { Check, Minus } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

/** Package ids map to `agency.pkg_<id>_*` translation keys and to the lead form's `project` value. */
type PackageId = "webshop" | "wholesale" | "b2b";

interface PackageDef {
  id: PackageId;
  /** From-price in whole euros, excl. VAT. Decision: MASTERPLAN.md "Prijzen tonen op de site" */
  price: number;
  featured?: boolean;
}

export const PACKAGES: PackageDef[] = [
  { id: "webshop", price: 12500 },
  { id: "wholesale", price: 24500, featured: true },
  { id: "b2b", price: 19500 },
];

export const CARE_PLAN_MONTHLY = 750;

export function formatEuro(amount: number, locale: string): string {
  return new Intl.NumberFormat(locale === "en" ? "en-IE" : locale, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

interface PackageCardsProps {
  locale: string;
  /** Show the "not included" list (pricing page) */
  showExclusions?: boolean;
  className?: string;
}

/**
 * The three build packages plus the mandatory care plan.
 * Every card links to /contact with the package preselected in the lead form.
 */
export async function PackageCards({ locale, showExclusions = false, className }: PackageCardsProps) {
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });

  return (
    <div className={cn("mx-auto max-w-7xl px-4 sm:px-6 lg:px-8", className)}>
      <div className="grid gap-6 lg:grid-cols-3">
        {PACKAGES.map((pkg) => {
          const includes = t(`pkg_${pkg.id}_inc` as const).split("|");
          const excludes = t(`pkg_${pkg.id}_exc` as const).split("|");
          return (
            <article
              key={pkg.id}
              className={cn(
                "relative flex flex-col rounded-[var(--radius-lg)] border bg-background-secondary p-6 sm:p-8",
                pkg.featured ? "border-gold/60 shadow-[var(--shadow-gold)]" : "border-border",
              )}
            >
              {pkg.featured && (
                <span className="absolute -top-3 left-6 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-midnight">
                  {t("pkg_featured")}
                </span>
              )}
              <h3 className="text-xl font-bold">{t(`pkg_${pkg.id}_name` as const)}</h3>
              <p className="mt-1 text-sm text-foreground-muted">{t(`pkg_${pkg.id}_for` as const)}</p>
              <p className="mt-6">
                <span className="text-sm text-foreground-muted">{t("pkg_from")} </span>
                <span className="text-3xl font-bold">{formatEuro(pkg.price, locale)}</span>
                <span className="ml-1 text-sm text-foreground-muted">{t("pkg_excl_vat")}</span>
              </p>

              <h4 className="mt-6 text-sm font-semibold">{t("pkg_includes")}</h4>
              <ul className="mt-3 space-y-2 text-sm">
                {includes.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              {showExclusions && (
                <>
                  <h4 className="mt-6 text-sm font-semibold">{t("pkg_not_included")}</h4>
                  <ul className="mt-3 space-y-2 text-sm text-foreground-muted">
                    {excludes.map((item) => (
                      <li key={item} className="flex gap-2">
                        <Minus className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              <div className="mt-auto pt-8">
                <Link
                  href={`/contact?project=${pkg.id}`}
                  className={cn(
                    "inline-flex w-full items-center justify-center rounded-[var(--radius-md)] px-5 py-3 text-sm font-semibold transition-colors",
                    pkg.featured
                      ? "bg-gold text-midnight hover:bg-gold-hover"
                      : "border border-gold/40 text-gold hover:bg-gold/10",
                  )}
                >
                  {t("pkg_choose")}
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-[var(--radius-lg)] border border-border bg-background-secondary p-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-lg font-bold">{t("pkg_care_name")}</h3>
          <p className="text-sm text-foreground-muted">{t("pkg_care_for")}</p>
          <p className="mt-2 text-sm">{t("pkg_care_inc").split("|").join(" · ")}</p>
        </div>
        <p className="shrink-0">
          <span className="text-2xl font-bold">{formatEuro(CARE_PLAN_MONTHLY, locale)}</span>
          <span className="ml-1 text-sm text-foreground-muted">
            {t("pkg_per_month")}, {t("pkg_excl_vat")}
          </span>
        </p>
      </div>
    </div>
  );
}
