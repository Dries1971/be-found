import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { cn } from "@/lib/utils";

type Who = "founders" | "ai" | "auto" | "you" | "designer";

/**
 * The nine-step process. Each step is labelled with who does the work,
 * so "faster with AI" is concrete. Decision: MASTERPLAN.md "Werkwijze in 9 stappen"
 */
const STEPS: { n: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9; who: Who[] }[] = [
  { n: 1, who: ["founders", "you"] },
  { n: 2, who: ["founders", "ai"] },
  { n: 3, who: ["founders"] },
  { n: 4, who: ["founders", "you"] },
  { n: 5, who: ["ai", "designer", "founders"] },
  { n: 6, who: ["ai", "founders", "auto"] },
  { n: 7, who: ["auto", "founders", "you"] },
  { n: 8, who: ["founders", "auto"] },
  { n: 9, who: ["founders", "ai"] },
];

const WHO_STYLE: Record<Who, string> = {
  founders: "bg-gold/15 text-gold",
  ai: "bg-teal/15 text-teal",
  auto: "bg-foreground/10 text-foreground-muted",
  you: "bg-foreground/10 text-foreground",
  designer: "bg-foreground/10 text-foreground-muted",
};

interface ProcessStepsProps {
  locale: string;
  /** Show only the first N steps (homepage teaser) */
  limit?: number;
  className?: string;
}

export async function ProcessSteps({ locale, limit, className }: ProcessStepsProps) {
  const t = await getTranslations({ locale: locale as Locale, namespace: "agency" });
  const steps = limit ? STEPS.slice(0, limit) : STEPS;

  return (
    <ol className={cn("mx-auto grid max-w-5xl gap-4 px-4 sm:px-6 lg:px-8", className)}>
      {steps.map((step) => (
        <li
          key={step.n}
          className="flex gap-4 rounded-[var(--radius-lg)] border border-border bg-background-secondary p-5 sm:p-6"
        >
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-midnight"
            aria-hidden="true"
          >
            {step.n}
          </span>
          <div>
            <h3 className="text-lg font-semibold">{t(`step_${step.n}_name` as const)}</h3>
            <p className="mt-1 text-sm leading-relaxed text-foreground-muted">{t(`step_${step.n}_desc` as const)}</p>
            <ul className="mt-3 flex flex-wrap gap-2" aria-label="Who">
              {step.who.map((w) => (
                <li key={w} className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", WHO_STYLE[w])}>
                  {t(`who_${w}` as const)}
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}
