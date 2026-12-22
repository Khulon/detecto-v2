import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ cookies: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next/server", () => ({ connection: vi.fn() }));
vi.mock("next/cache", () => ({ updateTag: vi.fn(), cacheTag: vi.fn(), cacheLife: vi.fn() }));

const { createSessionToken, verifySessionToken, passwordMatches, adminConfigured } = await import(
  "@/lib/server/admin-auth"
);
const { missingDates, nextFreeDate } = await import("@/lib/server/admin-data");

describe("admin session", () => {
  beforeEach(() => {
    vi.stubEnv("ADMIN_PASSWORD", "correct horse");
    vi.stubEnv("ADMIN_SESSION_SECRET", "x".repeat(40));
  });
  afterEach(() => vi.unstubAllEnvs());

  it("accepts its own token until it expires", () => {
    const now = Date.UTC(2026, 0, 1);
    const token = createSessionToken(now);
    expect(verifySessionToken(token, now + 1000)).toBe(true);
    expect(verifySessionToken(token, now + 8 * 24 * 3600 * 1000)).toBe(false);
  });

  it("rejects tampered tokens and tokens signed with another secret", () => {
    const now = Date.now();
    const token = createSessionToken(now);
    const [exp, sig] = token.split(".");
    expect(verifySessionToken(`${Number(exp) + 999999}.${sig}`, now)).toBe(false);
    expect(verifySessionToken("garbage", now)).toBe(false);
    expect(verifySessionToken(undefined, now)).toBe(false);
    vi.stubEnv("ADMIN_SESSION_SECRET", "y".repeat(40));
    expect(verifySessionToken(token, now)).toBe(false);
  });

  it("checks the password and needs both settings", () => {
    expect(passwordMatches("correct horse")).toBe(true);
    expect(passwordMatches("correct hors")).toBe(false);
    expect(adminConfigured()).toBe(true);
    vi.stubEnv("ADMIN_SESSION_SECRET", "short");
    expect(adminConfigured()).toBe(false);
    vi.stubEnv("ADMIN_PASSWORD", "");
    expect(passwordMatches("")).toBe(false);
  });
});

describe("schedule helpers", () => {
  it("finds gaps and the next free date", () => {
    expect(missingDates(["2026-01-01", "2026-01-04", "2026-01-02"])).toEqual(["2026-01-03"]);
    expect(nextFreeDate(["2026-01-01", "2026-01-04"], "2026-01-02")).toBe("2026-01-05");
    expect(nextFreeDate(["2026-01-01"], "2026-02-01")).toBe("2026-02-01");
    expect(nextFreeDate([], "2026-02-01")).toBe("2026-02-01");
  });
});
