"use client";

import Script from "next/script";
import { useEffect } from "react";
import { CONSENT_EVENT, getConsent } from "./consent";

declare global {
  interface Window {
    adsbygoogle?: unknown[] & { requestNonPersonalizedAds?: number; pauseAdRequests?: number };
  }
}

const CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

/**
 * Google AdSense Auto ads, as on the original site. Ads are non-personalised
 * until the player accepts cookies.
 */
export function AdSense() {
  useEffect(() => {
    if (!CLIENT) return;
    const apply = () => {
      const ads = (window.adsbygoogle = window.adsbygoogle || []);
      ads.requestNonPersonalizedAds = getConsent() === "accepted" ? 0 : 1;
    };
    apply();
    window.addEventListener(CONSENT_EVENT, apply);
    return () => window.removeEventListener(CONSENT_EVENT, apply);
  }, []);

  if (!CLIENT) return null;
  return (
    <Script
      id="adsense"
      async
      strategy="afterInteractive"
      crossOrigin="anonymous"
      src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${CLIENT}`}
    />
  );
}
