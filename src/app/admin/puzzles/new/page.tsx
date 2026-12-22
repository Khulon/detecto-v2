import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/admin-auth";
import { listAdminPuzzles, nextFreeDate } from "@/lib/server/admin-data";
import { todayUtc } from "@/lib/server/dates";
import { AdminLoading, AdminNav } from "../../AdminNav";
import { PuzzleForm } from "../../PuzzleForm";
import styles from "../../admin.module.css";

export default function NewPuzzlePage() {
  return (
    <>
      <AdminNav />
      <h1 className={styles.h1}>New puzzle</h1>
      <Suspense fallback={<AdminLoading />}>
        <NewPuzzle />
      </Suspense>
    </>
  );
}

async function NewPuzzle() {
  await requireAdmin();
  const dates = (await listAdminPuzzles()).map((r) => r.date);
  return (
    <div className={styles.panel}>
      <PuzzleForm
        initial={{
          publishDate: nextFreeDate(dates, todayUtc()),
          title: "",
          scenario: "",
          solution: "",
          difficulty: 2,
          points: [{ point: "", hint: "", isKeypoint: true }],
          deleted: false,
        }}
      />
    </div>
  );
}
