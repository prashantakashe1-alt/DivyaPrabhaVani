import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  setDoc,
} from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { getDb, getFirebaseStorage } from "@/lib/firebase/client";
import type { PosterThemeId } from "@/lib/admin/social-poster-canvas";

export type SocialPosterStatus =
  | "draft"
  | "ready"
  | "approved"
  | "scheduled"
  | "published"
  | "failed";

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
  themeId?: PosterThemeId;
  verseId?: string;
  partLabel?: string;
  showDayBadge: boolean;
  showQr: boolean;
  showPhoto: boolean;
  status: SocialPosterStatus;
  scheduledDate: string;
  scheduledSlot?: "morning" | "evening" | "";
  approvedAt?: string;
  approvedBy?: string;
  igImageUrl?: string;
  fbImageUrl?: string;
  fbPostId?: string;
  igPostId?: string;
  autoPostError?: string;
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
    themeId: record.themeId || "pothi-cream",
    verseId: (record.verseId || "").slice(0, 160),
    partLabel: (record.partLabel || "").slice(0, 160),
    showDayBadge: Boolean(record.showDayBadge),
    showQr: Boolean(record.showQr),
    showPhoto: Boolean(record.showPhoto),
    status: record.status,
    scheduledDate: cleanDate,
    scheduledSlot:
      record.scheduledSlot === "morning" || record.scheduledSlot === "evening"
        ? record.scheduledSlot
        : "",
    createdAt: record.createdAt,
    updatedAt: record.updatedAt,
    createdBy: (record.createdBy || "").slice(0, 200),
  };
  if (record.approvedAt) sanitized.approvedAt = record.approvedAt;
  if (record.approvedBy) sanitized.approvedBy = record.approvedBy.slice(0, 200);
  if (record.igImageUrl) sanitized.igImageUrl = record.igImageUrl.slice(0, 2048);
  if (record.fbImageUrl) sanitized.fbImageUrl = record.fbImageUrl.slice(0, 2048);
  if (record.fbPostId) sanitized.fbPostId = record.fbPostId.slice(0, 200);
  if (record.igPostId) sanitized.igPostId = record.igPostId.slice(0, 200);
  if (record.autoPostError) sanitized.autoPostError = record.autoPostError.slice(0, 1000);
  if (record.status === "published" && record.publishedAt) {
    sanitized.publishedAt = record.publishedAt;
  }
  return sanitized;
}

export async function uploadPosterImagesToStorage(
  posterId: string,
  igBlob: Blob | null,
  fbBlob: Blob | null
): Promise<{ igImageUrl?: string; fbImageUrl?: string; error?: string }> {
  try {
    const storage = getFirebaseStorage();
    if (!storage) {
      return { error: "Firebase Storage उपलब्ध नहीं है।" };
    }
    const cleanId = posterId.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 100);
    let igImageUrl: string | undefined;
    let fbImageUrl: string | undefined;

    if (igBlob) {
      const igRef = ref(storage, `media/social-posters/${cleanId}/ig.png`);
      await uploadBytes(igRef, igBlob, { contentType: "image/png" });
      igImageUrl = await getDownloadURL(igRef);
    }
    if (fbBlob) {
      const fbRef = ref(storage, `media/social-posters/${cleanId}/fb.png`);
      await uploadBytes(fbRef, fbBlob, { contentType: "image/png" });
      fbImageUrl = await getDownloadURL(fbRef);
    }
    return { igImageUrl, fbImageUrl };
  } catch (err) {
    return {
      error: err instanceof Error ? err.message : "Storage अपलोड विफल रहा।",
    };
  }
}

export async function uploadMultiPageSetToStorage(
  setSlug: string,
  pageBlobs: Array<{ pageNumber: number; blob: Blob }>
): Promise<{ urls: Array<{ pageNumber: number; url: string }>; error?: string }> {
  try {
    const storage = getFirebaseStorage();
    if (!storage) {
      return { urls: [], error: "Firebase Storage उपलब्ध नहीं है।" };
    }
    const cleanSlug = setSlug.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 80) || "pothi-set";
    const stamp = Date.now().toString(36);
    const urls: Array<{ pageNumber: number; url: string }> = [];

    for (const item of pageBlobs) {
      const pageRef = ref(
        storage,
        `media/social-pothi-pages/${cleanSlug}-${stamp}/page-${item.pageNumber}.png`
      );
      await uploadBytes(pageRef, item.blob, { contentType: "image/png" });
      const url = await getDownloadURL(pageRef);
      urls.push({ pageNumber: item.pageNumber, url });
    }
    return { urls };
  } catch (err) {
    return {
      urls: [],
      error: err instanceof Error ? err.message : "Storage अपलोड विफल रहा।",
    };
  }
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
