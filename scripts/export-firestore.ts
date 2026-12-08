import fs from "node:fs";
import path from "node:path";
import { initAdmin } from "./firebase-admin";

const COLLECTIONS = [
  "modules",
  "categories",
  "contents",
  "temples",
  "saints",
  "daily_feed",
  "media_tracks",
] as const;

async function exportDb() {
  const { db } = initAdmin();
  const output: Record<string, Record<string, unknown>> = {};

  for (const col of COLLECTIONS) {
    const snap = await db.collection(col).get();
    output[col] = {};
    snap.forEach((docSnap) => {
      output[col][docSnap.id] = docSnap.data();
    });
    console.log(`Exported ${snap.size} docs from ${col}`);
  }

  const backupDir = path.join(process.cwd(), "backups");
  fs.mkdirSync(backupDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const filePath = path.join(backupDir, `tirthvani-backup-${stamp}.json`);
  fs.writeFileSync(filePath, JSON.stringify(output, null, 2), "utf-8");
  console.log(`\nBackup saved cleanly to: ${filePath}`);
}

exportDb().catch((err) => {
  console.error("Export failed:", err);
  process.exit(1);
});
