import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionProps {
  title?: string;
  subtitle?: string;
  children: ReactNode;
  muted?: boolean;
  className?: string;
}

/** Plain page section with a centred heading, matching the existing section components. */
export function Section({ title, subtitle, children, muted = false, className }: SectionProps) {
  return (
    <section className={cn("w-full py-16 sm:py-20", muted ? "bg-background-secondary" : "bg-background", className)}>
      {(title || subtitle) && (
        <div className="mx-auto mb-10 max-w-2xl px-4 text-center">
          {title && <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h2>}
          {subtitle && <p className="mt-4 text-lg leading-relaxed text-foreground-muted">{subtitle}</p>}
        </div>
      )}
      {children}
    </section>
  );
}
