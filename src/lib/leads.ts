import { z } from "zod";

/** Allowed values for the lead form's select fields. Shared by form and API. */
export const LEAD_PROJECTS = ["wholesale", "webshop", "b2b", "migration", "advice"] as const;
export const LEAD_PLATFORMS = [
  "none",
  "woocommerce",
  "shopify",
  "magento",
  "wix",
  "lightspeed",
  "other",
] as const;
export const LEAD_BUDGETS = ["12k-25k", "25k-50k", "50k+", "unknown"] as const;
export const LEAD_TIMINGS = ["0-3m", "3-6m", "later"] as const;

/** Human-readable platform names (brand names, not translated). */
export const PLATFORM_LABELS: Record<(typeof LEAD_PLATFORMS)[number], string | null> = {
  none: null,
  woocommerce: "WooCommerce",
  shopify: "Shopify",
  magento: "Magento / Adobe Commerce",
  wix: "Wix",
  lightspeed: "Lightspeed",
  other: null,
};

const optionalText = (max: number) => z.string().trim().max(max).optional().default("");

export const leadSchema = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: optionalText(50),
  company: z.string().trim().min(1).max(200),
  shopUrl: optionalText(500),
  project: z.enum(LEAD_PROJECTS),
  platform: z.enum(LEAD_PLATFORMS),
  budget: z.enum(LEAD_BUDGETS),
  timing: z.enum(LEAD_TIMINGS),
  message: optionalText(5000),
  locale: z.string().min(2).max(5).optional().default("en"),
  /** Page the visitor came from (path only), for attribution */
  sourcePath: optionalText(300),
  /** Honeypot — real visitors leave it empty; the API silently drops filled ones */
  website: z.string().max(500).optional().default(""),
});

export type Lead = z.infer<typeof leadSchema>;

/**
 * Rough priority for Joost's follow-up. Not shown to the visitor.
 * hot  = main offer or budget ≥ €25k, starting within 3 months
 * warm = known budget or start within 6 months
 * cold = the rest
 */
export function scoreLead(lead: Pick<Lead, "project" | "budget" | "timing">): "hot" | "warm" | "cold" {
  const bigBudget = lead.budget === "25k-50k" || lead.budget === "50k+";
  const soon = lead.timing === "0-3m";
  if (soon && (bigBudget || lead.project === "wholesale")) return "hot";
  if (lead.budget !== "unknown" || lead.timing !== "later") return "warm";
  return "cold";
}
