import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";
import {
  ContentItemSchema,
  TempleSchema,
  type ContentItem,
  type DailyFeed,
  type Saint,
  type SpiritualModule,
  type Temple,
} from "@/lib/schemas/spiritual";
import {
  STARTER_CONTENTS,
  STARTER_DAILY_FEED,
  STARTER_MODULES,
  STARTER_SAINTS,
  STARTER_TEMPLES,
} from "@/lib/seed/starter-data";
import { enrichTempleWithVerifiedPhoto } from "@/lib/seed/temple-wikimedia-photos";

/**
 * DivyaPrabhaVani Data Repository
 *
 * Reads live published documents from Firestore when available, and gracefully
 * falls back to verified starter data during initial local setup / before the
 * first `npm run db:seed` run so the PWA never crashes on an empty database.
 */

export async function getActiveModules(): Promise<SpiritualModule[]> {
  try {
    const db = getDb();
    if (!db) return STARTER_MODULES.filter((m) => m.isActive);
    const q = query(
      collection(db, "modules"),
      where("isActive", "==", true),
      orderBy("order", "asc")
    );
    const snap = await getDocs(q);
    if (snap.empty) return STARTER_MODULES.filter((m) => m.isActive);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SpiritualModule, "id">) }));
  } catch {
    return STARTER_MODULES.filter((m) => m.isActive);
  }
}

export async function getAllModules(): Promise<SpiritualModule[]> {
  try {
    const db = getDb();
    if (!db) return STARTER_MODULES;
    const q = query(collection(db, "modules"), orderBy("order", "asc"));
    const snap = await getDocs(q);
    if (snap.empty) return STARTER_MODULES;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<SpiritualModule, "id">) }));
  } catch {
    return STARTER_MODULES;
  }
}

export async function getPublishedContents(moduleId?: string): Promise<ContentItem[]> {
  try {
    const db = getDb();
    if (!db) {
      return STARTER_CONTENTS.filter(
        (c) => c.status === "published" && (!moduleId || c.moduleId === moduleId)
      );
    }
    const q = moduleId
      ? query(
          collection(db, "contents"),
          where("moduleId", "==", moduleId),
          where("status", "==", "published"),
          orderBy("order", "asc")
        )
      : query(
          collection(db, "contents"),
          where("status", "==", "published"),
          orderBy("publishedAt", "desc")
        );
    const snap = await getDocs(q);
    if (snap.empty) {
      return STARTER_CONTENTS.filter(
        (c) => c.status === "published" && (!moduleId || c.moduleId === moduleId)
      );
    }
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContentItem, "id">) }));
  } catch {
    return STARTER_CONTENTS.filter(
      (c) => c.status === "published" && (!moduleId || c.moduleId === moduleId)
    );
  }
}

export async function getContentBySlug(
  moduleId: string,
  slug: string,
  allowDraft = false
): Promise<ContentItem | null> {
  try {
    const db = getDb();
    if (db) {
      const ref = doc(db, "contents", slug);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = { id: snap.id, ...(snap.data() as Omit<ContentItem, "id">) };
        if (data.moduleId === moduleId && (allowDraft || data.status === "published")) {
          return data;
        }
      }
    }
  } catch {
    // Fall through to starter dataset
  }
  const found = STARTER_CONTENTS.find(
    (c) => c.moduleId === moduleId && c.slug === slug && (allowDraft || c.status === "published")
  );
  return found ?? null;
}

export async function getPublishedTemples(): Promise<Temple[]> {
  const starter = STARTER_TEMPLES.filter((t) => t.status === "published").map(
    enrichTempleWithVerifiedPhoto
  );
  try {
    const db = getDb();
    if (!db) return starter;
    const q = query(
      collection(db, "temples"),
      where("status", "==", "published"),
      orderBy("order", "asc")
    );
    const snap = await getDocs(q);
    if (snap.empty) return starter;
    return snap.docs.map((d) =>
      enrichTempleWithVerifiedPhoto({ id: d.id, ...(d.data() as Omit<Temple, "id">) })
    );
  } catch {
    return starter;
  }
}

export async function getTempleBySlug(slug: string, allowDraft = false): Promise<Temple | null> {
  try {
    const db = getDb();
    if (db) {
      const snap = await getDoc(doc(db, "temples", slug));
      if (snap.exists()) {
        const data = { id: snap.id, ...(snap.data() as Omit<Temple, "id">) };
        if (allowDraft || data.status === "published") {
          return enrichTempleWithVerifiedPhoto(data);
        }
      }
    }
  } catch {
    // Fall through
  }
  const found = STARTER_TEMPLES.find(
    (t) => t.slug === slug && (allowDraft || t.status === "published")
  );
  return found ? enrichTempleWithVerifiedPhoto(found) : null;
}

export async function getPublishedSaints(): Promise<Saint[]> {
  try {
    const db = getDb();
    if (!db) return STARTER_SAINTS.filter((s) => s.status === "published");
    const q = query(
      collection(db, "saints"),
      where("status", "==", "published"),
      orderBy("order", "asc")
    );
    const snap = await getDocs(q);
    if (snap.empty) return STARTER_SAINTS.filter((s) => s.status === "published");
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Saint, "id">) }));
  } catch {
    return STARTER_SAINTS.filter((s) => s.status === "published");
  }
}

export async function getSaintBySlug(slug: string): Promise<Saint | null> {
  try {
    const db = getDb();
    if (db) {
      const snap = await getDoc(doc(db, "saints", slug));
      if (snap.exists()) {
        const data = { id: snap.id, ...(snap.data() as Omit<Saint, "id">) };
        if (data.status === "published") return data;
      }
    }
  } catch {
    // Fall through
  }
  return STARTER_SAINTS.find((s) => s.slug === slug && s.status === "published") ?? null;
}

export async function getTodayDailyFeed(): Promise<DailyFeed> {
  try {
    const db = getDb();
    if (!db) return STARTER_DAILY_FEED;
    const today = new Date().toISOString().slice(0, 10);
    const snap = await getDoc(doc(db, "daily_feed", today));
    if (snap.exists()) {
      return { id: snap.id, ...(snap.data() as Omit<DailyFeed, "id">) };
    }
  } catch {
    // Fall through
  }
  return STARTER_DAILY_FEED;
}

// -----------------------------------------------------------------------------
// Admin CMS Write Operations (Protected by Firebase Auth Custom Claims + Rules)
// -----------------------------------------------------------------------------

export async function getAllContentsForAdmin(): Promise<ContentItem[]> {
  try {
    const db = getDb();
    if (!db) return STARTER_CONTENTS;
    const snap = await getDocs(collection(db, "contents"));
    if (snap.empty) return STARTER_CONTENTS;
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContentItem, "id">) }));
  } catch {
    return STARTER_CONTENTS;
  }
}

export async function saveContentItem(item: ContentItem): Promise<{ ok: boolean; error?: string }> {
  const parsed = ContentItemSchema.safeParse(item);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
    };
  }
  const db = getDb();
  if (!db) {
    return { ok: false, error: "Firebase client is not configured (.env.local missing)." };
  }
  await setDoc(doc(db, "contents", parsed.data.slug), parsed.data, { merge: true });
  return { ok: true };
}

export async function saveTempleItem(temple: Temple): Promise<{ ok: boolean; error?: string }> {
  const parsed = TempleSchema.safeParse(temple);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; "),
    };
  }
  const db = getDb();
  if (!db) {
    return { ok: false, error: "Firebase client is not configured." };
  }
  await setDoc(doc(db, "temples", parsed.data.slug), parsed.data, { merge: true });
  return { ok: true };
}
