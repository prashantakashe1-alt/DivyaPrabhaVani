import { initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { defineSecret } from "firebase-functions/params";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { HttpsError, onCall } from "firebase-functions/v2/https";

initializeApp();
const db = getFirestore();

const metaPageId = defineSecret("META_PAGE_ID");
const metaIgUserId = defineSecret("META_IG_USER_ID");
const metaPageAccessToken = defineSecret("META_PAGE_ACCESS_TOKEN");

const GRAPH_VERSION = "v21.0";

interface SocialPosterDoc {
  title?: string;
  captionHi?: string;
  captionMr?: string;
  igImageUrl?: string;
  fbImageUrl?: string;
  status?: string;
  scheduledDate?: string;
  scheduledSlot?: string;
}

function getIstDateAndSlot(): { dateIso: string; slot: "morning" | "evening" } {
  const now = new Date();
  const dateIso = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
  const hourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    hour12: false,
  }).format(now);
  const hour = Number(hourStr);
  return {
    dateIso,
    slot: hour < 13 ? "morning" : "evening",
  };
}

async function graphPost(
  path: string,
  params: Record<string, string>
): Promise<{ id?: string; error?: { message?: string } }> {
  const body = new URLSearchParams(params);
  const res = await fetch(`https://graph.facebook.com/${GRAPH_VERSION}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  });
  return (await res.json()) as { id?: string; error?: { message?: string } };
}

async function waitForIgContainerReady(
  containerId: string,
  accessToken: string
): Promise<boolean> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const res = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${containerId}?fields=status_code&access_token=${encodeURIComponent(
        accessToken
      )}`
    );
    const json = (await res.json()) as { status_code?: string };
    if (json.status_code === "FINISHED") return true;
    if (json.status_code === "ERROR" || json.status_code === "EXPIRED") return false;
    await new Promise((r) => setTimeout(r, 2500));
  }
  return false;
}

async function publishPosterDocToMeta(
  posterId: string,
  data: SocialPosterDoc
): Promise<{ ok: boolean; fbPostId?: string; igPostId?: string; error?: string }> {
  const pageId = metaPageId.value().trim();
  const igId = metaIgUserId.value().trim();
  const token = metaPageAccessToken.value().trim();

  if (!pageId || !igId || !token) {
    return {
      ok: false,
      error: "META_PAGE_ID, META_IG_USER_ID, या META_PAGE_ACCESS_TOKEN सेट नहीं है।",
    };
  }
  if (!data.fbImageUrl || !data.igImageUrl) {
    return {
      ok: false,
      error: "Storage इमेज URL (igImageUrl / fbImageUrl) उपलब्ध नहीं है। पहले Approve करें।",
    };
  }

  const caption = (data.captionHi || data.title || "दिव्य प्रभा वाणी").trim();
  const errors: string[] = [];
  let fbPostId: string | undefined;
  let igPostId: string | undefined;

  // 1. Publish to Facebook Page
  const fbRes = await graphPost(`${pageId}/photos`, {
    url: data.fbImageUrl,
    caption,
    access_token: token,
  });
  if (fbRes.id) {
    fbPostId = fbRes.id;
  } else {
    errors.push(`FB: ${fbRes.error?.message || "Unknown Facebook error"}`);
  }

  // 2. Publish to Instagram Business Account
  const igCreate = await graphPost(`${igId}/media`, {
    image_url: data.igImageUrl,
    caption,
    access_token: token,
  });
  if (igCreate.id) {
    const ready = await waitForIgContainerReady(igCreate.id, token);
    if (ready) {
      const igPub = await graphPost(`${igId}/media_publish`, {
        creation_id: igCreate.id,
        access_token: token,
      });
      if (igPub.id) {
        igPostId = igPub.id;
      } else {
        errors.push(`IG Publish: ${igPub.error?.message || "Failed"}`);
      }
    } else {
      errors.push("IG Container timeout or processing error");
    }
  } else {
    errors.push(`IG Create: ${igCreate.error?.message || "Failed"}`);
  }

  const nowIso = new Date().toISOString();
  const ref = db.collection("social_posters").doc(posterId);
  if (fbPostId || igPostId) {
    await ref.update({
      status: errors.length > 0 && (!fbPostId || !igPostId) ? "failed" : "published",
      ...(fbPostId ? { fbPostId } : {}),
      ...(igPostId ? { igPostId } : {}),
      publishedAt: nowIso,
      updatedAt: nowIso,
      autoPostError: errors.join(" | "),
    });
    return {
      ok: errors.length === 0,
      fbPostId,
      igPostId,
      error: errors.length > 0 ? errors.join(" | ") : undefined,
    };
  }

  const fullErr = errors.join(" | ") || "Meta publish failed";
  await ref.update({
    status: "failed",
    updatedAt: nowIso,
    autoPostError: fullErr.slice(0, 950),
  });
  return { ok: false, error: fullErr };
}

/**
 * Scheduled Auto-Poster: Runs daily at 06:30 AM and 06:30 PM IST (Asia/Kolkata).
 * Only picks records explicitly marked as status === "approved" in Studio.
 */
export const publishScheduledSocialPosters = onSchedule(
  {
    schedule: "30 6,18 * * *",
    timeZone: "Asia/Kolkata",
    region: "asia-south1",
    secrets: [metaPageId, metaIgUserId, metaPageAccessToken],
  },
  async () => {
    const { dateIso, slot } = getIstDateAndSlot();
    const snap = await db
      .collection("social_posters")
      .where("status", "==", "approved")
      .get();

    const dueDocs = snap.docs
      .filter((docSnap) => {
        const d = docSnap.data() as SocialPosterDoc;
        if (!d.scheduledDate) return false;
        if (d.scheduledDate < dateIso) return true;
        if (d.scheduledDate === dateIso) {
          if (slot === "morning") return d.scheduledSlot !== "evening";
          return true;
        }
        return false;
      })
      .slice(0, 2);

    for (const docSnap of dueDocs) {
      await publishPosterDocToMeta(docSnap.id, docSnap.data() as SocialPosterDoc);
    }
  }
);

/**
 * Manual Callable Trigger from /admin/social-studio ("अभी Meta पर भेजें")
 */
export const triggerSocialPosterNow = onCall(
  {
    region: "asia-south1",
    secrets: [metaPageId, metaIgUserId, metaPageAccessToken],
  },
  async (request) => {
    const role = request.auth?.token?.role;
    if (role !== "admin" && role !== "editor") {
      throw new HttpsError("permission-denied", "Admin या Editor अनुमति आवश्यक है।");
    }

    const posterId = String((request.data as { posterId?: string })?.posterId || "").trim();
    if (!posterId) {
      throw new HttpsError("invalid-argument", "posterId आवश्यक है।");
    }

    const snap = await db.collection("social_posters").doc(posterId).get();
    if (!snap.exists) {
      throw new HttpsError("not-found", "पोस्टर रिकॉर्ड नहीं मिला।");
    }

    const res = await publishPosterDocToMeta(snap.id, snap.data() as SocialPosterDoc);
    if (!res.ok) {
      return {
        ok: false,
        message: `Meta अपलोड में आंशिक/पूर्ण त्रुटि: ${res.error || "अज्ञात त्रुटि"}`,
      };
    }

    return {
      ok: true,
      message: `✓ Facebook (${res.fbPostId}) और Instagram (${res.igPostId}) पर सफलतापूर्वक पब्लिश हो गया!`,
    };
  }
);
