import { initAdmin } from "./firebase-admin";
import {
  STARTER_CATEGORIES,
  STARTER_CONTENTS,
  STARTER_DAILY_FEED,
  STARTER_MODULES,
  STARTER_SAINTS,
  STARTER_TEMPLES,
} from "../src/lib/seed/starter-data";

async function seed() {
  const { db } = initAdmin();
  console.log("Seeding TirthPrabhaVani starter data into Firestore...");

  for (const mod of STARTER_MODULES) {
    await db.collection("modules").doc(mod.id).set(mod, { merge: true });
  }
  for (const cat of STARTER_CATEGORIES) {
    await db.collection("categories").doc(cat.id).set(cat, { merge: true });
  }
  for (const content of STARTER_CONTENTS) {
    await db.collection("contents").doc(content.slug).set(content, { merge: true });
  }
  for (const temple of STARTER_TEMPLES) {
    await db.collection("temples").doc(temple.slug).set(temple, { merge: true });
  }
  for (const saint of STARTER_SAINTS) {
    await db.collection("saints").doc(saint.slug).set(saint, { merge: true });
  }
  await db
    .collection("daily_feed")
    .doc(STARTER_DAILY_FEED.id)
    .set(STARTER_DAILY_FEED, { merge: true });

  console.log("Done! Starter modules, texts, temples, saints, and daily shloka seeded.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
