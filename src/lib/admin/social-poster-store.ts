import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { getDb } from "@/lib/firebase/client";

export type SocialPosterStatus = "ready" | "scheduled" | "published";

export interface SocialPosterRecord {
  id: string;
  url: string;
  title: string;
  sectionLabel: string;
  verseText: string;
  meaningText: string;
  captionHi: string;
  captionMr: string;
  dayBadge: string;
  showDayBadge: boolean;
  showQr: boolean;
  showPhoto: boolean;
  status: SocialPosterStatus;
  scheduledDate: string;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  createdBy: string;
}

const LOCAL_STORAGE_KEY = "divyaprabhavani-social-posters-v1";

function readLocalCache(): SocialPosterRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SocialPosterRecord[]) : [];
  } catch {
    return [];
  }
}

function writeLocalCache(records: SocialPosterRecord[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(records.slice(0, 120)));
  } catch {
    // ignore storage quota errors
  }
}

function sanitizePosterForFirestore(record: SocialPosterRecord): SocialPosterRecord {
  const cleanDate = /^\d{4}-\d{2}-\d{2}$/.test(record.scheduledDate.trim())
    ? record.scheduledDate.trim()
    : "";
  const sanitized: SocialPosterRecord = {
    id: record.id.slice(0, 120),
    url: record.url.slice(0, 2048),
    title: (record.title || "दिव्य प्रभा वाणी").slice(0, 300),
    sectionLabel: (record.sectionLabel || "आध्यात्मिक पाठ").slice(0, 200),
    verseText: (record.verseText || "").slice(0, 4000),
    meaningText: (record.meaningText || "").slice(0, 4000),
    captionHi: (record.captionHi || "").slice(0, 5000),
    captionMr: (record.captionMr || "").slice(0, 5000),
    dayBadge: (record.dayBadge || "").slice(0, 100),
    showDayBadge: Boolean(record.showDayBadge),
    showQr: Boolean(record.showQr),
    showPhoto: Boolean(record.showPhoto),
    status: record.status,
    scheduledDate: cleanDate,
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    createdBy: (record.createdBy || "").slice(0, 200),
  };
  if (record.status === "published" && record.publishedAt) {
    sanitized.publishedAt = record.publishedAt;
  }
  return sanitized;
}

export async function listSocialPosters(): Promise<SocialPosterRecord[]> {
  const local = readLocalCache();
  try {
    const db = getDb();
    if (!db) return local;
    const q = query(collection(db, "social_posters"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    if (snap.empty) return local;
    const cloud = snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<SocialPosterRecord, "id">),
    }));
    writeLocalCache(cloud);
    return cloud;
  } catch {
    return local;
  }
}

export async function saveSocialPoster(
  record: SocialPosterRecord
): Promise<{ ok: boolean; savedToCloud: boolean; error?: string }> {
  const clean = sanitizePosterForFirestore(record);
  const existingLocal = readLocalCache();
  const nextLocal = [clean, ...existingLocal.filter((r) => r.id !== clean.id)].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );
  writeLocalCache(nextLocal);

  try {
    const db = getDb();
    if (!db) {
      return {
        ok: true,
        savedToCloud: false,
        error: "स्थानीय ब्राउज़र में सहेजा गया (Firebase कॉन्फ़िगर नहीं)।",
      };
    }
    await setDoc(doc(db, "social_posters", clean.id), clean);
    return { ok: true, savedToCloud: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Cloud save skipped";
    return { ok: true, savedToCloud: false, error: msg };
  }
}

export async function deleteSocialPoster(
  id: string
): Promise<{ ok: boolean; error?: string }> {
  const existingLocal = readLocalCache();
  writeLocalCache(existingLocal.filter((r) => r.id !== id));
  try {
    const db = getDb();
    if (!db) return { ok: true };
    await deleteDoc(doc(db, "social_posters", id));
    return { ok: true };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Delete failed";
    return { ok: false, error: msg };
  }
}
