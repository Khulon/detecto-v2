"use client";

import { useEffect, useState } from "react";
import { getConsent, setConsent } from "./consent";
import styles from "./CookieConsent.module.css";

export function CookieConsent() {
  const [state, setState] = useState<"hidden" | "shown" | "leaving">("hidden");

  useEffect(() => {
    if (getConsent()) return;
    const t = setTimeout(() => setState("shown"), 300);
    return () => clearTimeout(t);
  }, []);

  if (state === "hidden") return null;
  const choose = (v: "accepted" | "declined") => {
    setConsent(v);
    setState("leaving");
    setTimeout(() => setState("hidden"), 300);
  };

  return (
    <div className={`${styles.container} ${state === "leaving" ? styles.leaving : ""}`} role="dialog" aria-label="Cookie preferences">
      <div className={styles.card}>
        <p className={styles.title}>🍪 Cookie Preferences</p>
        <p className={styles.description}>
          We use cookies to enhance your experience, analyze traffic, and support our free puzzles through relevant
          advertisements. By clicking &quot;Accept&quot;, you agree to our use of these tools. View our{" "}
          <a className={styles.link} href="/privacy.html">
            Privacy Policy
          </a>
          .
        </p>
        <div className={styles.buttons}>
          <button type="button" className={`press ${styles.button} ${styles.decline}`} onClick={() => choose("declined")}>
            Decline
          </button>
          <button type="button" className={`press ${styles.button} ${styles.accept}`} onClick={() => choose("accepted")}>
            Accept
          </button>
        </div>
      </div>
    </div>
  );
}
