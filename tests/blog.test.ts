import { describe, expect, it } from "vitest";
import { formatPostDate, paragraphs, parseCsv, parseInline, postImageUrl, rowsToPosts } from "@/lib/blog";

describe("blog", () => {
  it("parses quoted CSV with commas, quotes and newlines", () => {
    const csv = 'title,sub\r\n"Hello, world","He said ""hi""\nthen left"\nlast,row';
    expect(parseCsv(csv)).toEqual([
      ["title", "sub"],
      ["Hello, world", 'He said "hi"\nthen left'],
      ["last", "row"],
    ]);
  });

  it("builds posts newest first with default author and slug", () => {
    const rows = [
      ["title", "subTitle", "date", "body", "imageId", "author", "slug"],
      ["Old", "s", "2025-12-01", "b", "", "", "old"],
      ["", "skipped"],
      ["New", "s", "2026-01-05", "b", "", "Ana", ""],
    ];
    const posts = rowsToPosts(rows);
    expect(posts.map((p) => p.title)).toEqual(["New", "Old"]);
    expect(posts[0]).toMatchObject({ author: "Ana", slug: "post-0" });
    expect(posts[1]).toMatchObject({ author: "The Dopamint Team", slug: "old" });
  });

  it("formats dates and image urls like the original", () => {
    expect(formatPostDate("2026-01-05T12:00:00")).toBe("January 5, 2026");
    expect(formatPostDate("soon")).toBe("soon");
    expect(postImageUrl("https://drive.google.com/file/d/1AbCdEfGhIjKlMnOpQrStUvWxYz012345/view")).toBe(
      "https://drive.google.com/thumbnail?id=1AbCdEfGhIjKlMnOpQrStUvWxYz012345&sz=w1000",
    );
    expect(postImageUrl("")).toBeNull();
  });

  it("splits bold and italic", () => {
    expect(parseInline("a **b** c *d*")).toEqual([
      { text: "a ", style: "plain" },
      { text: "b", style: "bold" },
      { text: " c ", style: "plain" },
      { text: "d", style: "italic" },
    ]);
    expect(paragraphs("one\n\n\ntwo\n\n ")).toEqual(["one", "two"]);
  });
});
