import type { AnchorHTMLAttributes } from "react";
import { Link } from "@/i18n/navigation";

/**
 * Locale-aware link for internal paths ("/contact" → "/nl/contact" on Dutch pages);
 * a plain anchor for external URLs, anchors and mailto links.
 */
export function SmartLink({ href, ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  if (href.startsWith("/")) {
    return <Link href={href} {...props} />;
  }
  return <a href={href} {...props} />;
}
