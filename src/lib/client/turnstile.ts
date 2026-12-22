/**
 * Invisible Cloudflare Turnstile. Only active when NEXT_PUBLIC_TURNSTILE_SITE_KEY
 * is set; otherwise getTurnstileToken resolves undefined and the server skips it.
 */
type TurnstileApi = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  execute: (id: string) => void;
  reset: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
let ready: Promise<TurnstileApi> | undefined;
let widgetId: string | undefined;
let waiting: { resolve: (t: string) => void; reject: (e: Error) => void } | undefined;

function load(): Promise<TurnstileApi> {
  ready ??= new Promise((resolve, reject) => {
    if (window.turnstile) return resolve(window.turnstile);
    const s = document.createElement("script");
    s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    s.async = true;
    s.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("Turnstile missing")));
    s.onerror = () => {
      ready = undefined;
      reject(new Error("Turnstile failed to load"));
    };
    document.head.appendChild(s);
  });
  return ready;
}

/** Start loading early so the first question isn't delayed. */
export function preloadTurnstile() {
  if (SITE_KEY) load().catch(() => {});
}

export async function getTurnstileToken(): Promise<string | undefined> {
  if (!SITE_KEY) return undefined;
  const ts = await load();
  if (!widgetId) {
    const el = document.createElement("div");
    el.style.position = "fixed";
    el.style.bottom = "8px";
    el.style.left = "8px";
    el.style.zIndex = "100000";
    document.body.appendChild(el);
    widgetId = ts.render(el, {
      sitekey: SITE_KEY,
      action: "chat",
      execution: "execute",
      appearance: "interaction-only",
      callback: (token: string) => waiting?.resolve(token),
      "error-callback": () => waiting?.reject(new Error("Security check failed")),
      "expired-callback": () => widgetId && ts.reset(widgetId),
    });
  }
  const token = await new Promise<string>((resolve, reject) => {
    waiting = { resolve, reject };
    ts.execute(widgetId!);
  });
  waiting = undefined;
  ts.reset(widgetId!);
  return token;
}
