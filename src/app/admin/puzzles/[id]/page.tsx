import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/admin-auth";
import { getPuzzle } from "@/lib/server/admin-data";
import { todayUtc } from "@/lib/server/dates";
import { AdminLoading, AdminNav } from "../../AdminNav";
import { PuzzleForm } from "../../PuzzleForm";
import styles from "../../admin.module.css";

export default function EditPuzzlePage(props: PageProps<"/admin/puzzles/[id]">) {
  return (
    <>
      <AdminNav />
      <Suspense fallback={<AdminLoading />}>
        <EditPuzzle {...props} />
      </Suspense>
    </>
  );
}

async function EditPuzzle({ params, searchParams }: PageProps<"/admin/puzzles/[id]">) {
  await requireAdmin();
  const id = Number((await params).id);
  const puzzle = Number.isInteger(id) ? await getPuzzle(id) : null;
  if (!puzzle) notFound();
  const saved = (await searchParams).saved === "1";
  const released = puzzle.publishDate <= todayUtc();

  return (
    <>
      <div className={styles.topbar} style={{ marginBottom: 12 }}>
        <h1 className={styles.h1} style={{ margin: 0 }}>
          {puzzle.title || "Untitled"} · {puzzle.publishDate}
        </h1>
        <div className={styles.nav}>
          <Link href={`/admin/puzzles/${puzzle.id}/questions`} className={styles.buttonGhost}>
            Questions asked
          </Link>
        </div>
      </div>
      {saved && <p className={styles.ok}>Puzzle created.</p>}
      <div className={styles.panel}>
        <PuzzleForm
          id={puzzle.id}
          released={released}
          initial={{
            publishDate: puzzle.publishDate,
            title: puzzle.title,
            scenario: puzzle.scenario,
            solution: puzzle.solution,
            difficulty: puzzle.difficulty,
            points: puzzle.points,
            deleted: puzzle.deleted,
          }}
        />
      </div>
    </>
  );
}
