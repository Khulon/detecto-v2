import { Suspense } from "react";
import { requireAdmin } from "@/lib/server/admin-auth";
import { AdminLoading, AdminNav } from "../AdminNav";
import { ImportForm } from "./ImportForm";
import styles from "../admin.module.css";

export default function ImportPage() {
  return (
    <>
      <AdminNav />
      <h1 className={styles.h1}>Import puzzles</h1>
      <Suspense fallback={<AdminLoading />}>
        <Gate />
      </Suspense>
    </>
  );
}

async function Gate() {
  await requireAdmin();
  return (
    <div className={styles.panel}>
      <p className={styles.muted} style={{ marginBottom: 12 }}>
        Upload the Mystery Creation workbook (.xlsx, &quot;Mystery Schedule&quot; sheet) or a .json list in the same
        format as data/puzzles.json. Check the file first, then import.
      </p>
      <ImportForm />
    </div>
  );
}
