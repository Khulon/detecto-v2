/**
 * Blog posts live in a public Google Sheet (one row per post), exactly as on
 * the original site. These helpers are pure so they can be tested.
 */

export type BlogPost = {
  title: string;
  subTitle: string;
  date: string;
  body: string;
  imageId: string;
  author: string;
  slug: string;
};

/** RFC 4180 CSV: quoted fields may hold commas, quotes ("") and newlines. */
export function parseCsv(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < csv.length; i++) {
    const ch = csv[i];
    if (quoted) {
      if (ch === '"' && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && csv[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

/** Rows (header first) to posts, newest first, each with a usable slug. */
export function rowsToPosts(rows: string[][]): BlogPost[] {
  const posts: BlogPost[] = rows
    .slice(1)
    .filter((r) => r[0]?.trim())
    .map((r) => ({
      title: r[0].trim(),
      subTitle: r[1]?.trim() ?? "",
      date: r[2]?.trim() ?? "",
      body: r[3]?.trim() ?? "",
      imageId: r[4]?.trim() ?? "",
      author: r[5]?.trim() || "The Dopamint Team",
      slug: r[6]?.trim() ?? "",
    }));
  const time = (d: string) => {
    const t = new Date(d).getTime();
    return Number.isNaN(t) ? 0 : t;
  };
  posts.sort((a, b) => time(b.date) - time(a.date));
  return posts.map((p, i) => ({ ...p, slug: p.slug || `post-${i}` }));
}

export function formatPostDate(date: string): string {
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

/** Google Drive thumbnail URL for a file id or a Drive link. */
export function postImageUrl(imageId: string): string | null {
  if (!imageId) return null;
  const id = imageId.includes("drive.google.com") ? (imageId.match(/[-\w]{25,}/)?.[0] ?? imageId) : imageId;
  return `https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w1000`;
}

export type Inline = { text: string; style: "plain" | "bold" | "italic" };

/** Splits **bold** and *italic* markers, as the original blog did. */
export function parseInline(text: string): Inline[] {
  const parts: Inline[] = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  for (const m of text.matchAll(re)) {
    const i = m.index ?? 0;
    if (i > last) parts.push({ text: text.slice(last, i), style: "plain" });
    const t = m[0];
    parts.push(t.startsWith("**") ? { text: t.slice(2, -2), style: "bold" } : { text: t.slice(1, -1), style: "italic" });
    last = i + t.length;
  }
  if (last < text.length) parts.push({ text: text.slice(last), style: "plain" });
  return parts;
}

export function paragraphs(body: string): string[] {
  return body
    .split(/\n\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
}
