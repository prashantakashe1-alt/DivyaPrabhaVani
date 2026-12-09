import type { MediaAsset } from "@/lib/schemas/spiritual";

/**
 * Resolves a portable MediaAsset into an image/audio URL.
 *
 * Because Firestore stores relative `storagePath` (e.g. "media/chalisa/hanuman.webp")
 * rather than hardcoded project URLs, moving to a new Firebase project requires
 * ONLY updating NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET in .env!
 */
export function resolveMediaUrl(asset?: MediaAsset): string | null {
  if (!asset) return null;
  if (asset.storagePath) {
    const bucket = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
    if (bucket) {
      const encodedPath = encodeURIComponent(asset.storagePath.replace(/^\/+/, ""));
      return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodedPath}?alt=media`;
    }
  }
  if (asset.publicPath) {
    return asset.publicPath;
  }
  if (asset.externalUrl) {
    return asset.externalUrl;
  }
  return null;
}
