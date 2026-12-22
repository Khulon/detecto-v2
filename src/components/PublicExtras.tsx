"use client";

import { usePathname } from "next/navigation";
import { AdSense } from "./AdSense";
import { CookieConsent } from "./CookieConsent";

/** Cookie banner and ads belong to the public site, not the admin pages. */
export function PublicExtras() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;
  return (
    <>
      <CookieConsent />
      <AdSense />
    </>
  );
}
