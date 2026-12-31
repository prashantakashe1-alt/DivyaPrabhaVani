import {
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { getDb, getFirebaseStorage } from "@/lib/firebase/client";
import {
  getTodayIstKey,
  type DayScheduleEntry,
} from "@/lib/cards/mantra-card-canvas";
import type { MonthlyScheduleImport } from "@/lib/cards/card-schedule-qa";

export type MantraScheduleDocStatus = "staging" | "published";

export interface StoredMantraMonthDoc extends MonthlyScheduleImport {
  status: MantraScheduleDocStatus;
  totalDays: number;
  approvedDaysCount: number;
  pendingDaysCount: number;
  qaPassed: boolean;
  updatedAt: string;
  updatedBy?: string;
  publishedAt?: string;
  publishedBy?: string;
}

export interface MonthBackupRecord {
  id: string;
  backedUpAt: string;
  backedUpBy?: string;
  publishedAt?: string;
  totalDays: number;
  month: string;
  snapshot: StoredMantraMonthDoc;
}

export interface CmsStalenessReport {
  status: "ok" | "warning" | "critical";
  today: string;
  remainingPublishedDays: number;
  maxPublishedDate: string | null;
  nextMonthPublished: boolean;
  message: string;
}

const COLLECTION = "mantra_card_schedules";
const MAX_CARD_IMAGE_BYTES = 500 * 1024; // 500 KB hygiene limit

export async function listMantraScheduleMonths(): Promise<StoredMantraMonthDoc[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const snap = await getDocs(collection(db, COLLECTION));
    return snap.docs
      .map((d) => d.data() as StoredMantraMonthDoc)
      .sort((a, b) => String(b.month).localeCompare(String(a.month)));
  } catch {
    return [];
  }
}

export async function getPublishedDayFromFirestore(
  istDateKey = getTodayIstKey()
): Promise<DayScheduleEntry | null> {
  const db = getDb();
  if (!db || !/^\d{4}-\d{2}-\d{2}$/.test(istDateKey)) return null;
  const ym = istDateKey.slice(0, 7);
  try {
    const snap = await getDoc(doc(db, COLLECTION, ym));
    if (!snap.exists()) return null;
    const data = snap.data() as StoredMantraMonthDoc;
    if (data.status !== "published" || !Array.isArray(data.days)) return null;
    const found = data.days.find((d) => d.date === istDateKey);
    return found || null;
  } catch {
    return null;
  }
}

export async function saveMantraMonthToFirestore(
  payload: MonthlyScheduleImport,
  status: MantraScheduleDocStatus,
  qaPassed: boolean,
  userEmail: string
): Promise<{ ok: boolean; backupCreated?: boolean; error?: string }> {
  const db = getDb();
  if (!db) return { ok: false, error: "Firebase Firestore कॉन्फ़िगर नहीं है।" };
  if (status === "published" && !qaPassed) {
    return { ok: false, error: "QA जांच पास किए बिना Publish नहीं किया जा सकता।" };
  }

  const now = new Date().toISOString();
  const ym = payload.month;
  const docRef = doc(db, COLLECTION, ym);

  let backupCreated = false;
  try {
    // 2. Staging Backup: Before publishing over an existing published month, archive previous version
    if (status === "published") {
      const existingSnap = await getDoc(docRef);
      if (existingSnap.exists()) {
        const prev = existingSnap.data() as StoredMantraMonthDoc;
        if (prev.status === "published") {
          const backupId = now.replace(/[:.]/g, "-");
          await setDoc(doc(db, COLLECTION, ym, "history", backupId), {
            id: backupId,
            backedUpAt: now,
            backedUpBy: userEmail,
            publishedAt: prev.publishedAt || "",
            totalDays: prev.totalDays || prev.days?.length || 0,
            month: ym,
            snapshot: prev,
          });
          backupCreated = true;
        }
      }
    }

    const approvedDaysCount = payload.days.filter((d) => d.status === "approved").length;
    const cleanDoc: StoredMantraMonthDoc = {
      version: payload.version ?? 3,
      month: payload.month,
      ...(payload.fileSlug ? { fileSlug: payload.fileSlug } : {}),
      ...(payload.fileName ? { fileName: payload.fileName } : {}),
      ...(payload.generatedAt ? { generatedAt: payload.generatedAt } : {}),
      days: payload.days,
      status,
      totalDays: payload.days.length,
      approvedDaysCount,
      pendingDaysCount: payload.days.length - approvedDaysCount,
      qaPassed,
      updatedAt: now,
      updatedBy: userEmail,
      ...(status === "published" ? { publishedAt: now, publishedBy: userEmail } : {}),
    };

    await setDoc(docRef, cleanDoc);
    return { ok: true, backupCreated };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Firestore सहेजने में त्रुटि।",
    };
  }
}

export async function listMonthBackups(ym: string): Promise<MonthBackupRecord[]> {
  const db = getDb();
  if (!db || !/^\d{4}-\d{2}$/.test(ym)) return [];
  try {
    const q = query(collection(db, COLLECTION, ym, "history"), orderBy("backedUpAt", "desc"));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as MonthBackupRecord);
  } catch {
    return [];
  }
}

export async function rollbackMonthFromBackup(
  backup: MonthBackupRecord,
  userEmail: string
): Promise<{ ok: boolean; error?: string }> {
  return saveMantraMonthToFirestore(backup.snapshot, "published", true, userEmail);
}

/**
 * 5. Storage Audit: Uploads a card image to media/mantra-cards/{ym}/ with <= 500 KB check
 */
export async function uploadMantraCardImage(
  ym: string,
  file: File
): Promise<{ ok: boolean; url?: string; fileName?: string; error?: string }> {
  if (!file.type.startsWith("image/")) {
    return { ok: false, error: `${file.name}: केवल इमेज फ़ाइल (JPG/PNG/WebP) अनुमत है।` };
  }
  if (file.size > MAX_CARD_IMAGE_BYTES) {
    return {
      ok: false,
      error: `${file.name}: फ़ाइल ${(file.size / 1024).toFixed(0)} KB है (अधिकतम 500 KB अनुमत)।`,
    };
  }
  const storage = getFirebaseStorage();
  if (!storage) return { ok: false, error: "Firebase Storage उपलब्ध नहीं है।" };

  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100);
    const storageRef = ref(storage, `media/mantra-cards/${ym}/${safeName}`);
    await uploadBytes(storageRef, file, { contentType: file.type });
    const url = await getDownloadURL(storageRef);
    return { ok: true, url, fileName: file.name };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Storage अपलोड विफल रहा।",
    };
  }
}

/**
 * 4. Staleness Monitor: Alerts if <= 5 published days remain or >= 25th without next month
 */
export function computeCmsStaleness(months: StoredMantraMonthDoc[]): CmsStalenessReport {
  const today = getTodayIstKey();
  const [ty, tm, td] = today.split("-").map(Number);
  const nextDt = new Date(Date.UTC(ty, tm, 1));
  const nextYm = `${nextDt.getUTCFullYear()}-${String(nextDt.getUTCMonth() + 1).padStart(2, "0")}`;

  const publishedMonths = months.filter((m) => m.status === "published");
  let remainingPublishedDays = 0;
  let maxPublishedDate: string | null = null;

  for (const m of publishedMonths) {
    for (const d of m.days || []) {
      if (!maxPublishedDate || d.date > maxPublishedDate) maxPublishedDate = d.date;
      if (d.date >= today) remainingPublishedDays++;
    }
  }

  const nextMonthPublished = publishedMonths.some((m) => m.month === nextYm);

  if (remainingPublishedDays <= 5) {
    return {
      status: "critical",
      today,
      remainingPublishedDays,
      maxPublishedDate,
      nextMonthPublished,
      message: `⚠ स्टेलनेस अलर्ट: Firestore में केवल ${remainingPublishedDays} दिनों के प्रकाशित कार्ड शेष हैं! कृपया अगला महीना (${nextYm}) आयात कर पब्लिश करें।`,
    };
  }
  if (td >= 25 && !nextMonthPublished) {
    return {
      status: "warning",
      today,
      remainingPublishedDays,
      maxPublishedDate,
      nextMonthPublished,
      message: `⚠ आज ${td} तारीख है — अगला महीना (${nextYm}) अभी CMS में पब्लिश नहीं हुआ है।`,
    };
  }
  return {
    status: "ok",
    today,
    remainingPublishedDays,
    maxPublishedDate,
    nextMonthPublished,
    message: `✓ लाइव शेड्यूल स्वस्थ है: अगले ${remainingPublishedDays} दिनों के कार्ड पब्लिश हैं (अंतिम तिथि: ${maxPublishedDate})।`,
  };
}
