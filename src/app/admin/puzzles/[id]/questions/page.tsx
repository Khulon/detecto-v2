import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/admin-auth";
import { getPuzzle, pointHitRates, questionsFor } from "@/lib/server/admin-data";
import { AdminLoading, AdminNav } from "../../../AdminNav";
import styles from "../../../admin.module.css";

const PAGE_SIZE = 100;

export default function QuestionsPage(props: PageProps<"/admin/puzzles/[id]/questions">) {
  return (
    <>
      <AdminNav />
      <Suspense fallback={<AdminLoading />}>
        <Questions {...props} />
      </Suspense>
    </>
  );
}

async function Questions({ params, searchParams }: PageProps<"/admin/puzzles/[id]/questions">) {
  await requireAdmin();
  const id = Number((await params).id);
  const puzzle = Number.isInteger(id) ? await getPuzzle(id) : null;
  if (!puzzle) notFound();
  const pageParam = Number((await searchParams).page ?? 0);
  const page = Number.isInteger(pageParam) && pageParam >= 0 ? pageParam : 0;
  const [log, hits] = await Promise.all([
    questionsFor(puzzle.id, page, PAGE_SIZE),
    pointHitRates(puzzle.id, puzzle.points.length),
  ]);
  const pages = Math.max(1, Math.ceil(log.total / PAGE_SIZE));

  return (
    <>
      <h1 className={styles.h1}>
        <Link href={`/admin/puzzles/${puzzle.id}`} style={{ color: "inherit" }}>
          {puzzle.title || "Untitled"} · {puzzle.publishDate}
        </Link>
      </h1>
      <div className={styles.stats}>
        <Stat label="Questions" value={log.total} />
        <Stat label="Average closeness" value={log.avgCloseness ?? "–"} />
        <Stat label="Invalid questions" value={log.invalid} />
        <Stat label="Average AI time" value={log.avgLatencyMs != null ? `${log.avgLatencyMs} ms` : "–"} />
      </div>

      <div className={styles.panel}>
        <p className={styles.muted} style={{ marginBottom: 8 }}>
          How often each point was matched
        </p>
        {puzzle.points.map((p, i) => (
          <p key={i} style={{ fontSize: 14, marginBottom: 4 }}>
            <b>{hits[i]}</b> · {p.isKeypoint ? "🔑" : "🧩"} {p.point}
          </p>
        ))}
      </div>

      {log.total === 0 ? (
        <p className={styles.muted}>
          No questions logged yet. Logging is on when LOG_QUESTIONS is not set to &quot;false&quot;.
        </p>
      ) : (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>When (UTC)</th>
                <th>Question</th>
                <th>Answer</th>
                <th>Closeness</th>
                <th>Points matched</th>
              </tr>
            </thead>
            <tbody>
              {log.rows.map((q) => (
                <tr key={q.id}>
                  <td style={{ whiteSpace: "nowrap" }}>{q.createdAt.toISOString().slice(0, 16).replace("T", " ")}</td>
                  <td>{q.question}</td>
                  <td className={q.answer === "yes" ? styles.yes : q.answer === "no" ? styles.no : undefined}>
                    {q.answer}
                  </td>
                  <td>{q.closeness}</td>
                  <td>
                    {q.points
                      .map((hit, i) => (hit ? i + 1 : null))
                      .filter(Boolean)
                      .join(", ") || "–"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className={styles.nav} style={{ marginTop: 16 }}>
          {page > 0 && (
            <Link className={styles.buttonGhost} href={`?page=${page - 1}`}>
              Newer
            </Link>
          )}
          <span className={styles.muted}>
            Page {page + 1} of {pages}
          </span>
          {page + 1 < pages && (
            <Link className={styles.buttonGhost} href={`?page=${page + 1}`}>
              Older
            </Link>
          )}
        </div>
      )}
    </>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className={styles.stat}>
      <div className={styles.muted}>{label}</div>
      <div className={styles.statValue}>{value}</div>
    </div>
  );
}
