import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/admin-auth";
import { listAdminPuzzles, missingDates, nextFreeDate } from "@/lib/server/admin-data";
import { todayUtc } from "@/lib/server/dates";
import { AdminLoading, AdminNav } from "./AdminNav";
import styles from "./admin.module.css";

export default function AdminHome() {
  return (
    <>
      <AdminNav />
      <Suspense fallback={<AdminLoading />}>
        <PuzzleTable />
      </Suspense>
    </>
  );
}

async function PuzzleTable() {
  await requireAdmin();
  const rows = await listAdminPuzzles();
  const today = todayUtc();
  const dates = rows.map((r) => r.date);
  const gaps = missingDates(dates);
  const upcoming = rows.filter((r) => r.date > today && !r.deleted).length;
  const totalQuestions = rows.reduce((n, r) => n + r.questions, 0);

  return (
    <>
      <div className={styles.stats}>
        <Stat label="Puzzles" value={rows.length} />
        <Stat label="Scheduled after today" value={upcoming} />
        <Stat label="Next free date" value={nextFreeDate(dates, today)} />
        <Stat label="Questions logged" value={totalQuestions} />
      </div>

      {upcoming === 0 && (
        <div className={styles.panel}>
          <p className={styles.error}>
            No puzzles are scheduled after today. Players will keep seeing the latest one until you add more.
          </p>
        </div>
      )}
      {gaps.length > 0 && (
        <div className={styles.panel}>
          <p className={styles.muted}>Days with no puzzle ({gaps.length}):</p>
          <div className={styles.chips} style={{ marginTop: 8 }}>
            {gaps.slice(0, 60).map((d) => (
              <span key={d} className={styles.chip}>
                {d}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th>Title</th>
              <th>Status</th>
              <th>Difficulty</th>
              <th>Points</th>
              <th>Questions</th>
              <th>Rating</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.number}</td>
                <td style={{ whiteSpace: "nowrap" }}>
                  <Link href={`/admin/puzzles/${r.id}`}>{r.date}</Link>
                </td>
                <td>
                  <Link href={`/admin/puzzles/${r.id}`}>{r.title || "Untitled"}</Link>
                </td>
                <td>
                  {r.deleted ? (
                    <span className={`${styles.badge} ${styles.badgeHidden}`}>Hidden</span>
                  ) : r.date > today ? (
                    <span className={`${styles.badge} ${styles.badgeSoon}`}>Scheduled</span>
                  ) : (
                    <span className={`${styles.badge} ${styles.badgeLive}`}>Live</span>
                  )}
                </td>
                <td>{"★".repeat(r.difficulty)}</td>
                <td>{r.pointCount}</td>
                <td>
                  <Link href={`/admin/puzzles/${r.id}/questions`}>{r.questions}</Link>
                </td>
                <td>{r.rating != null ? `${r.rating} (${r.ratingCount})` : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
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
