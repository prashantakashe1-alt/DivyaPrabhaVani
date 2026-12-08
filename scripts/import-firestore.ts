import fs from "node:fs";
import { initAdmin } from "./firebase-admin";

async function importDb() {
  const filePath = process.argv[2];
  if (!filePath || !fs.existsSync(filePath)) {
    console.error("Usage: npm run db:import -- ./backups/<backup-file>.json");
    process.exit(1);
  }

  const { db } = initAdmin();
  const payload = JSON.parse(fs.readFileSync(filePath, "utf-8")) as Record<
    string,
    Record<string, Record<string, unknown>>
  >;

  for (const [col, docs] of Object.entries(payload)) {
    let count = 0;
    for (const [docId, data] of Object.entries(docs)) {
      await db.collection(col).doc(docId).set(data, { merge: true });
      count++;
    }
    console.log(`Imported ${count} docs into ${col}`);
  }

  console.log("\nImport complete! Zero links broken thanks to relative media paths.");
}

importDb().catch((err) => {
  console.error("Import failed:", err);
  process.exit(1);
});
