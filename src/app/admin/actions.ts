"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { puzzleInputSchema, type PuzzleInput } from "@/lib/puzzle-input";
import { parsePuzzleWorkbook } from "@/lib/puzzle-xlsx";
import {
  adminConfigured,
  clearSessionCookie,
  passwordMatches,
  requireAdmin,
  setSessionCookie,
} from "@/lib/server/admin-auth";
import { DateTakenError, importPuzzles, savePuzzle } from "@/lib/server/admin-data";
import { hit, LIMITS } from "@/lib/server/ratelimit";
import { hashed, ipFromHeaders } from "@/lib/server/request";

export type FormState = { error?: string; ok?: string };

export async function login(_prev: FormState, form: FormData): Promise<FormState> {
  if (!adminConfigured()) return { error: "Admin is switched off. Set ADMIN_PASSWORD and ADMIN_SESSION_SECRET." };
  const ip = ipFromHeaders(await headers());
  if (!(await hit(LIMITS.adminLogin, hashed("admin", ip)))) {
    return { error: "Too many attempts. Try again in 15 minutes." };
  }
  const password = String(form.get("password") ?? "");
  if (!passwordMatches(password)) return { error: "Wrong password." };
  await setSessionCookie();
  redirect("/admin");
}

export async function logout() {
  await clearSessionCookie();
  redirect("/admin/login");
}

function firstIssue(e: z.ZodError): string {
  const issue = e.issues[0];
  const where = issue.path.length ? `${issue.path.join(".")}: ` : "";
  return `${where}${issue.message}`;
}

export async function savePuzzleAction(_prev: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = form.get("id") ? Number(form.get("id")) : undefined;
  let raw: unknown;
  try {
    raw = JSON.parse(String(form.get("data") ?? ""));
  } catch {
    return { error: "The form data could not be read." };
  }
  const parsed = puzzleInputSchema.safeParse(raw);
  if (!parsed.success) return { error: firstIssue(parsed.error) };
  let savedId: number;
  try {
    savedId = await savePuzzle(parsed.data, id);
  } catch (e) {
    if (e instanceof DateTakenError) return { error: e.message };
    throw e;
  }
  if (!id) redirect(`/admin/puzzles/${savedId}?saved=1`);
  return { ok: "Saved." };
}

export type ImportState = FormState & { preview?: { count: number; first?: string; last?: string; errors: string[] } };

const MAX_UPLOAD = 4 * 1024 * 1024 - 64 * 1024;

export async function importAction(_prev: ImportState, form: FormData): Promise<ImportState> {
  await requireAdmin();
  const file = form.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a .json or .xlsx file." };
  if (file.size > MAX_UPLOAD) return { error: "That file is too big (the limit is about 4 MB)." };

  let items: PuzzleInput[] = [];
  const errors: string[] = [];
  try {
    if (file.name.toLowerCase().endsWith(".xlsx")) {
      const parsed = await parsePuzzleWorkbook(await file.arrayBuffer());
      items = parsed.puzzles;
      errors.push(...parsed.errors);
    } else {
      const data: unknown = JSON.parse(await file.text());
      if (!Array.isArray(data)) return { error: "The JSON file must hold a list of puzzles." };
      data.forEach((entry, i) => {
        const r = puzzleInputSchema.safeParse(entry);
        if (r.success) items.push(r.data);
        else errors.push(`Item ${i + 1}: ${firstIssue(r.error)}`);
      });
    }
  } catch (e) {
    return { error: `Could not read the file: ${(e as Error).message}` };
  }

  const dates = items.map((p) => p.publishDate).sort();
  const preview = { count: items.length, first: dates[0], last: dates.at(-1), errors };
  if (form.get("mode") !== "import") return { preview };
  if (errors.length) return { preview, error: "Fix the errors before importing." };
  const r = await importPuzzles(items, form.get("overwrite") === "on");
  return {
    preview,
    ok: `Imported ${r.written} of ${r.total}. ${r.skipped ? `${r.skipped} skipped because their date already had a puzzle.` : ""}`.trim(),
  };
}
