/** Cookie choice, stored under the same key as the original site. */
export type Consent = "accepted" | "declined" | null;
const KEY = "cookieConsent";
export const CONSENT_EVENT = "detecto:consent";

export function getConsent(): Consent {
  try {
    const v = localStorage.getItem(KEY);
    return v === "accepted" || v === "declined" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(value: "accepted" | "declined") {
  try {
    localStorage.setItem(KEY, value);
    localStorage.setItem("cookieConsentDate", new Date().toISOString());
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: value }));
}
