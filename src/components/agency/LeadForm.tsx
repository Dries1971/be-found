"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname, useSearchParams } from "next/navigation";
import { Input, Textarea, Select, Label } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Alert, AlertDescription } from "@/components/ui/Alert";
import { LEAD_PLATFORMS, LEAD_PROJECTS, PLATFORM_LABELS } from "@/lib/leads";

type Status = "idle" | "sending" | "success" | "error";

/** Same-origin referrer path, so we know which page led to the request. */
function referrerPath(): string | null {
  if (!document.referrer) return null;
  try {
    const ref = new URL(document.referrer);
    return ref.origin === window.location.origin ? ref.pathname : null;
  } catch {
    return null;
  }
}

const BUDGETS = [
  { value: "12k-25k", key: "lead_budget_1" },
  { value: "25k-50k", key: "lead_budget_2" },
  { value: "50k+", key: "lead_budget_3" },
  { value: "unknown", key: "lead_budget_unknown" },
] as const;

const TIMINGS = [
  { value: "0-3m", key: "lead_timing_1" },
  { value: "3-6m", key: "lead_timing_2" },
  { value: "later", key: "lead_timing_3" },
] as const;

/**
 * Qualifying lead form for webshop projects. Posts to /api/leads.
 * `?project=<id>` preselects the project (used by package and page CTAs).
 */
export function LeadForm() {
  const t = useTranslations("agency");
  const locale = useLocale();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<Status>("idle");
  const startedRef = useRef(0);

  const requested = searchParams.get("project");
  const defaultProject = LEAD_PROJECTS.includes(requested as (typeof LEAD_PROJECTS)[number])
    ? (requested as string)
    : "";

  useEffect(() => {
    startedRef.current = Date.now();
  }, []);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("sending");
    const data = Object.fromEntries(new FormData(e.currentTarget));

    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-form-started": String(startedRef.current) },
        body: JSON.stringify({
          ...data,
          locale,
          sourcePath: searchParams.get("from") ?? referrerPath() ?? pathname,
        }),
      });
      if (!res.ok) throw new Error("Submit failed");
      setStatus("success");
      // Plausible custom event (no personal data)
      const plausible = (window as unknown as { plausible?: (e: string, o?: object) => void }).plausible;
      plausible?.("Lead", { props: { project: String(data.project), budget: String(data.budget) } });
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <Alert intent="success" aria-live="polite">
        <AlertDescription>{t("lead_success")}</AlertDescription>
      </Alert>
    );
  }

  const disabled = status === "sending";

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <input type="text" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="space-y-2">
        <Label htmlFor="project" required>{t("lead_project")}</Label>
        <Select id="project" name="project" required defaultValue={defaultProject} disabled={disabled}>
          <option value="" disabled>{t("lead_select")}</option>
          {LEAD_PROJECTS.map((p) => (
            <option key={p} value={p}>{t(`lead_project_${p}`)}</option>
          ))}
        </Select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="budget" required>{t("lead_budget")}</Label>
          <Select id="budget" name="budget" required defaultValue="" disabled={disabled}>
            <option value="" disabled>{t("lead_select")}</option>
            {BUDGETS.map((b) => (
              <option key={b.value} value={b.value}>{t(b.key)}</option>
            ))}
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="timing" required>{t("lead_timing")}</Label>
          <Select id="timing" name="timing" required defaultValue="" disabled={disabled}>
            <option value="" disabled>{t("lead_select")}</option>
            {TIMINGS.map((o) => (
              <option key={o.value} value={o.value}>{t(o.key)}</option>
            ))}
          </Select>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="platform" required>{t("lead_platform")}</Label>
        <Select id="platform" name="platform" required defaultValue="" disabled={disabled}>
          <option value="" disabled>{t("lead_select")}</option>
          {LEAD_PLATFORMS.map((p) => (
            <option key={p} value={p}>
              {PLATFORM_LABELS[p] ?? t(p === "none" ? "lead_platform_none" : "lead_platform_other")}
            </option>
          ))}
        </Select>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="name" required>{t("lead_name")}</Label>
          <Input id="name" name="name" autoComplete="name" required disabled={disabled} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="company" required>{t("lead_company")}</Label>
          <Input id="company" name="company" autoComplete="organization" required disabled={disabled} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="email" required>{t("lead_email")}</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required disabled={disabled} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">{t("lead_phone")}</Label>
          <Input id="phone" name="phone" type="tel" autoComplete="tel" disabled={disabled} />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="shopUrl">{t("lead_shop_url")}</Label>
        <Input id="shopUrl" name="shopUrl" type="text" inputMode="url" autoComplete="url" disabled={disabled} />
      </div>

      <div className="space-y-2">
        <Label htmlFor="message">{t("lead_message")}</Label>
        <Textarea id="message" name="message" rows={4} disabled={disabled} />
      </div>

      <Button type="submit" intent="primary" size="lg" className="w-full" disabled={disabled}>
        {disabled ? t("lead_sending") : t("lead_submit")}
      </Button>
      <p className="text-center text-xs text-foreground-muted">{t("lead_privacy")}</p>

      {status === "error" && (
        <Alert intent="error" aria-live="assertive">
          <AlertDescription>{t("lead_error")}</AlertDescription>
        </Alert>
      )}
    </form>
  );
}
