"use client";

import { useEffect, useState } from "react";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  Monitor,
  Smartphone,
  Tablet,
  Plus,
  Save,
  Send,
  Trash2,
  ArrowUp,
  ArrowDown,
  Lock,
  ShieldAlert,
  Sparkles,
  Film,
} from "lucide-react";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { AdminProfileMenu } from "@/components/admin/AdminProfileMenu";
import { getAllContentsForAdmin, saveContentItem } from "@/lib/data/repository";
import type {
  ContentBlock,
  ContentItem,
  SpiritualModule,
} from "@/lib/schemas/spiritual";
import { ReadingExperience } from "@/components/spiritual/ReadingExperience";
import { MantraCardsCmsPanel } from "@/components/admin/MantraCardsCmsPanel";

function createBlankContent(): ContentItem {
  const now = new Date().toISOString();
  return {
    id: `draft-${Date.now()}`,
    slug: "",
    moduleId: "chalisa",
    categoryIds: [],
    deity: "",
    ritualSlot: [],
    order: 10,
    status: "draft",
    availableLocales: ["hi"],
    title: { hi: "" },
    subtitle: { hi: "" },
    summary: { hi: "" },
    readingTimeMin: 5,
    hasSubsections: false,
    blocks: [
      {
        id: `b-${Date.now()}`,
        type: "rich_text",
        heading: { hi: "परिचय" },
        body: { hi: "" },
      },
    ],
    verification: {
      isVerified: false,
      checklist: {
        versesChecked: false,
        meaningReviewed: false,
        mediaTagged: true,
        sourcesAdded: false,
        historySeparated: true,
      },
      sources: [],
    },
    seo: { keywords: [] },
    createdAt: now,
    updatedAt: now,
  };
}

function isApprovedWikimediaUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      (parsed.hostname === "commons.wikimedia.org" ||
        parsed.hostname === "upload.wikimedia.org")
    );
  } catch {
    return false;
  }
}

export function AdminCmsWorkspace({
  modules,
}: {
  modules: SpiritualModule[];
}) {
  const router = useRouter();
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [userRole, setUserRole] = useState<"admin" | "editor" | "none">("none");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [cmsSection, setCmsSection] = useState<"content" | "mantra_cards">("content");
  const [items, setItems] = useState<ContentItem[]>([]);
  const [active, setActive] = useState<ContentItem>(createBlankContent());
  const [viewMode, setViewMode] = useState<
    "edit" | "mobile_preview" | "tablet_preview" | "desktop_preview"
  >("edit");
  const [bulkPasteText, setBulkPasteText] = useState("");
  const [showBulkPaste, setShowBulkPaste] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthLoading(false);
      return;
    }
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (!u) {
        setUserRole("none");
        setItems([]);
        setAuthLoading(false);
        return;
      }
      try {
        const token = await u.getIdTokenResult();
        const role = token.claims.role;
        if (role === "admin" || role === "editor") {
          setUserRole(role);
          const liveDocs = await getAllContentsForAdmin();
          setItems(liveDocs);
          if (liveDocs.length > 0) {
            setActive(liveDocs[0]);
          }
        } else {
          setUserRole("none");
          setItems([]);
        }
      } catch {
        setUserRole("none");
        setItems([]);
      } finally {
        setAuthLoading(false);
      }
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError("Firebase Auth कॉन्फ़िगर नहीं है।");
      return;
    }
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword("");
    } catch {
      setAuthError("ईमेल या पासवर्ड गलत है, अथवा यह खाता सक्रिय नहीं है।");
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    const auth = getFirebaseAuth();
    if (auth) await signOut(auth);
    router.replace("/admin/logged-out");
  };

  const allChecksPassed =
    active.verification.checklist.versesChecked &&
    active.verification.checklist.meaningReviewed &&
    active.verification.checklist.mediaTagged &&
    active.verification.checklist.sourcesAdded;

  const updateBlock = (index: number, next: ContentBlock) => {
    const blocks = [...active.blocks];
    blocks[index] = next;
    setActive({ ...active, blocks });
  };

  const moveBlock = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= active.blocks.length) return;
    const blocks = [...active.blocks];
    const [moved] = blocks.splice(index, 1);
    blocks.splice(target, 0, moved);
    setActive({ ...active, blocks });
  };

  const removeBlock = (index: number) => {
    setActive({
      ...active,
      blocks: active.blocks.filter((_, i) => i !== index),
    });
  };

  const addBlock = (type: "verse_block" | "rich_text" | "callout" | "references") => {
    const id = `blk-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    let block: ContentBlock;
    if (type === "verse_block") {
      block = {
        id,
        type: "verse_block",
        label: "श्लोक / चौपाई",
        originalText: "",
        meaning: { hi: "" },
      };
    } else if (type === "callout") {
      block = {
        id,
        type: "callout",
        variant: "significance",
        title: { hi: "पाठ विधि / विशेष महत्व" },
        body: { hi: "" },
      };
    } else if (type === "references") {
      block = {
        id,
        type: "references",
        items: [{ title: "" }],
      };
    } else {
      block = {
        id,
        type: "rich_text",
        heading: { hi: "विवरण" },
        body: { hi: "" },
      };
    }
    setActive({ ...active, blocks: [...active.blocks, block] });
  };

  const handleBulkVerseSplit = () => {
    const chunks = bulkPasteText
      .split(/\n\s*\n/)
      .map((c) => c.trim())
      .filter(Boolean);
    if (chunks.length === 0) return;

    const newBlocks: ContentBlock[] = chunks.map((text, idx) => ({
      id: `bulk-${Date.now()}-${idx}`,
      type: "verse_block",
      label: `पद ${idx + 1}`,
      originalText: text,
      meaning: { hi: "" },
    }));

    setActive({ ...active, blocks: [...active.blocks, ...newBlocks] });
    setBulkPasteText("");
    setShowBulkPaste(false);
    setStatusMessage(`${newBlocks.length} नए श्लोक/चौपाई ब्लॉक जोड़े गए।`);
  };

  const handlePersist = async (targetStatus: ContentItem["status"]) => {
    const extUrl = active.heroImage?.externalUrl;
    if (extUrl && !isApprovedWikimediaUrl(extUrl)) {
      setStatusMessage(
        "कॉपीराइट एवं सुरक्षा नीति: किसी अन्य वेबसाइट का रैंडम इमेज URL स्वीकृत नहीं है। केवल स्थानीय चित्र (/images/...), अपनी मूल फ़ोटो, या Wikimedia Commons (commons.wikimedia.org / upload.wikimedia.org) का ही उपयोग करें।"
      );
      return;
    }
    if (targetStatus === "published" && !allChecksPassed) {
      setStatusMessage("प्रकाशित करने से पहले कृपया सभी सत्यापन जाँच (Checklist) पूरी करें।");
      return;
    }

    setSaving(true);
    setStatusMessage(null);
    const now = new Date().toISOString();
    const payload: ContentItem = {
      ...active,
      id: active.slug || active.id,
      status: targetStatus,
      updatedAt: now,
      publishedAt: targetStatus === "published" ? active.publishedAt || now : active.publishedAt,
      verification: {
        ...active.verification,
        isVerified: targetStatus === "published" ? true : active.verification.isVerified,
        verifiedBy: user?.email || active.verification.verifiedBy || "Admin",
        verifiedAt: targetStatus === "published" ? now : active.verification.verifiedAt,
      },
    };

    const res = await saveContentItem(payload);
    setSaving(false);

    if (!res.ok) {
      setStatusMessage(`त्रुटि: ${res.error}`);
      return;
    }

    setActive(payload);
    setItems((prev) => {
      const exists = prev.some((i) => i.slug === payload.slug);
      return exists ? prev.map((i) => (i.slug === payload.slug ? payload : i)) : [payload, ...prev];
    });
    setStatusMessage(
      targetStatus === "published"
        ? `सफलतापूर्वक प्रकाशित (Published): /${payload.moduleId}/${payload.slug}`
        : `ड्राफ्ट सहेजा गया (${targetStatus})।`
    );
  };

  const textModules = modules.filter(
    (m) =>
      m.contentType === "devotional_text" ||
      m.contentType === "scripture" ||
      m.contentType === "article"
  );

  // 1. Checking authentication session
  if (authLoading) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center text-sm" style={{ color: "var(--ink-muted)" }}>
        सत्यापन जाँच चल रही है…
      </div>
    );
  }

  // 2. Strict Separate Login Gate (Zero CMS UI shown to unauthenticated visitors)
  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="rounded-3xl p-7 pothi-card space-y-6">
          <div className="text-center space-y-2">
            <span
              className="w-12 h-12 mx-auto rounded-full flex items-center justify-center border"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--accent-brass)",
                color: "var(--accent-kumkum)",
              }}
            >
              <Lock className="w-5 h-5" />
            </span>
            <h1 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
              दिव्य प्रभा वाणी — संपादकीय लॉगिन
            </h1>
            <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
              Authorized Admin / Editor Sign-In Only
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4 text-sm">
            <div className="space-y-1">
              <label htmlFor="admin-email" className="block text-xs font-medium">
                एडमिन ईमेल (Email)
              </label>
              <input
                id="admin-email"
                name="email"
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@divyaprabhavani.in"
                className="w-full px-3.5 py-2.5 rounded-xl border text-sm"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-parchment)" }}
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="admin-password" className="block text-xs font-medium">
                पासवर्ड (Password)
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-10 rounded-xl border text-sm"
                  style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-parchment)" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: "var(--ink-muted)" }}
                  aria-label="पासवर्ड दिखाएँ/छिपाएँ"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {authError && (
              <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={signingIn}
              className="w-full py-2.5 rounded-xl text-sm font-medium cursor-pointer disabled:opacity-50"
              style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
            >
              {signingIn ? "लॉगिन हो रहा है…" : "सुरक्षित लॉगिन करें (Sign In)"}
            </button>
          </form>

          <div className="text-center pt-2 border-t text-xs" style={{ borderColor: "var(--border-subtle)" }}>
            <Link href="/" className="hover:underline" style={{ color: "var(--ink-muted)" }}>
              ← मुख्य वेबसाइट पर वापस जाएँ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 3. Authenticated user WITHOUT Admin/Editor custom claim — Access Denied
  if (userRole === "none") {
    return (
      <div className="max-w-md mx-auto px-4 py-14">
        <div className="rounded-3xl p-7 pothi-card text-center space-y-4">
          <ShieldAlert className="w-10 h-10 mx-auto" style={{ color: "var(--accent-kumkum)" }} />
          <h1 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
            प्रवेश अनुमति नहीं है (Access Denied)
          </h1>
          <p className="text-xs leading-relaxed" style={{ color: "var(--ink-secondary)" }}>
            खाता <strong>{user.email}</strong> के पास संपादकीय (Admin / Editor) भूमिका नहीं है। कृपया प्रोजेक्ट एडमिन से भूमिका असाइन करवाएँ।
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleLogout}
              className="px-4 py-2 rounded-full text-xs font-medium cursor-pointer"
              style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
            >
              लॉगआउट करें
            </button>
            <Link
              href="/"
              className="px-4 py-2 rounded-full text-xs border"
              style={{ borderColor: "var(--border-subtle)", color: "var(--ink-secondary)" }}
            >
              मुख्य पृष्ठ
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Top CMS Bar */}
      <header className="rounded-2xl p-4 pothi-card flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-pothi text-2xl" style={{ color: "var(--ink-primary)" }}>
            दिव्य प्रभा वाणी — Admin CMS ({userRole.toUpperCase()})
          </h1>
          <p className="text-xs" style={{ color: "var(--ink-muted)" }}>
            Draft → Mobile / Tablet / Desktop Preview → Verification Checklist → Publish
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex rounded-full p-0.5 border text-xs"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--accent-gold)" }}
          >
            <button
              type="button"
              onClick={() => setCmsSection("content")}
              className="px-3 py-1 rounded-full cursor-pointer font-semibold"
              style={{
                backgroundColor: cmsSection === "content" ? "var(--accent-kumkum)" : "transparent",
                color: cmsSection === "content" ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              📄 पाठ CMS
            </button>
            <button
              type="button"
              onClick={() => setCmsSection("mantra_cards")}
              className="px-3 py-1 rounded-full cursor-pointer font-semibold"
              style={{
                backgroundColor: cmsSection === "mantra_cards" ? "var(--accent-kumkum)" : "transparent",
                color: cmsSection === "mantra_cards" ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              🪔 आज का मंत्र कार्ड्स
            </button>
          </div>

          {cmsSection === "content" && (
          <div
            className="inline-flex rounded-full p-0.5 border text-xs"
            style={{ backgroundColor: "var(--bg-surface)", borderColor: "var(--border-subtle)" }}
          >
            <button
              type="button"
              onClick={() => setViewMode("edit")}
              className="px-3 py-1 rounded-full cursor-pointer"
              style={{
                backgroundColor: viewMode === "edit" ? "var(--accent-kumkum)" : "transparent",
                color: viewMode === "edit" ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              संपादक (Edit)
            </button>
            <button
              type="button"
              onClick={() => setViewMode("mobile_preview")}
              className="px-3 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor:
                  viewMode === "mobile_preview" ? "var(--accent-kumkum)" : "transparent",
                color: viewMode === "mobile_preview" ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              <Smartphone className="w-3.5 h-3.5" />
              मोबाइल
            </button>
            <button
              type="button"
              onClick={() => setViewMode("tablet_preview")}
              className="px-3 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor:
                  viewMode === "tablet_preview" ? "var(--accent-kumkum)" : "transparent",
                color: viewMode === "tablet_preview" ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              <Tablet className="w-3.5 h-3.5" />
              टैबलेट
            </button>
            <button
              type="button"
              onClick={() => setViewMode("desktop_preview")}
              className="px-3 py-1 rounded-full inline-flex items-center gap-1 cursor-pointer"
              style={{
                backgroundColor:
                  viewMode === "desktop_preview" ? "var(--accent-kumkum)" : "transparent",
                color: viewMode === "desktop_preview" ? "#FAF6EE" : "var(--ink-secondary)",
              }}
            >
              <Monitor className="w-3.5 h-3.5" />
              डेस्कटॉप
            </button>
          </div>
          )}

          <Link
            href="/admin/social-studio"
            className="px-3 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors hover:opacity-90"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--accent-gold)",
              color: "var(--accent-kumkum)",
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            सोशल मीडिया स्टूडियो
          </Link>

          <Link
            href="/admin/video-studio"
            className="px-3 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 transition-colors hover:opacity-90"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--accent-gold)",
              color: "var(--accent-kumkum)",
            }}
          >
            <Film className="w-3.5 h-3.5" />
            शॉर्ट वीडियो स्टूडियो
          </Link>

          <AdminProfileMenu
            user={user}
            role={userRole === "editor" ? "editor" : "admin"}
          />
        </div>
      </header>

      {statusMessage && (
        <div
          className="rounded-xl px-4 py-2.5 text-xs border"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--accent-brass)",
            color: "var(--ink-primary)",
          }}
        >
          {statusMessage}
        </div>
      )}

      {cmsSection === "mantra_cards" ? (
        <MantraCardsCmsPanel
          userEmail={user.email || "admin"}
          userRole={userRole === "editor" ? "editor" : "admin"}
        />
      ) : (
      /* Main Split Workspace */
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        {/* Left Sidebar: Content List */}
        <aside className="rounded-2xl p-4 pothi-card space-y-3 h-fit">
          <button
            type="button"
            onClick={() => {
              setActive(createBlankContent());
              setViewMode("edit");
            }}
            className="w-full py-2.5 px-3 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer"
            style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
          >
            <Plus className="w-4 h-4" />
            <span>नया पाठ जोड़ें</span>
          </button>

          <div className="space-y-1.5">
            {items.map((item) => {
              const selected = item.slug === active.slug && item.id === active.id;
              return (
                <button
                  key={`${item.id}-${item.slug}`}
                  type="button"
                  onClick={() => setActive(item)}
                  className="w-full text-left px-3 py-2.5 rounded-xl text-xs border transition-colors cursor-pointer"
                  style={{
                    backgroundColor: selected ? "var(--bg-surface)" : "transparent",
                    borderColor: selected ? "var(--accent-brass)" : "var(--border-subtle)",
                  }}
                >
                  <p className="font-medium truncate" style={{ color: "var(--ink-primary)" }}>
                    {item.title.hi || "(शीर्षकहीन ड्राफ्ट)"}
                  </p>
                  <div className="flex items-center justify-between mt-1 text-[10px]" style={{ color: "var(--ink-muted)" }}>
                    <span>/{item.moduleId}/{item.slug || "..."}</span>
                    <span className="uppercase">{item.status}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Area: Editor OR Live Preview */}
        {viewMode !== "edit" ? (
          <div className="rounded-2xl p-4 sandal-surface flex justify-center">
            <div
              className={
                viewMode === "mobile_preview"
                  ? "w-[390px] max-w-full rounded-[32px] border-4 shadow-lg overflow-y-auto max-h-[82vh]"
                  : viewMode === "tablet_preview"
                    ? "w-[768px] max-w-full rounded-[24px] border-4 shadow-md overflow-y-auto max-h-[82vh]"
                    : "w-full rounded-2xl border overflow-y-auto max-h-[82vh]"
              }
              style={{
                backgroundColor: "var(--bg-parchment)",
                borderColor: "var(--border-subtle)",
              }}
            >
              <ReadingExperience item={active} isPreview />
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Core Metadata Card */}
            <section className="rounded-2xl p-5 pothi-card space-y-4 text-sm">
              <h2 className="font-pothi text-lg" style={{ color: "var(--accent-kumkum)" }}>
                १. मूल जानकारी (Hindi-First Metadata)
              </h2>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium">शीर्षक (हिंदी) *</label>
                  <input
                    value={active.title.hi}
                    onChange={(e) =>
                      setActive({ ...active, title: { ...active.title, hi: e.target.value } })
                    }
                    placeholder="उदा. श्री शिव चालीसा"
                    className="w-full px-3 py-2 rounded-xl border text-sm"
                    style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-parchment)" }}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">URL Slug (अंग्रेजी छोटे अक्षर) *</label>
                  <input
                    value={active.slug}
                    onChange={(e) =>
                      setActive({
                        ...active,
                        slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"),
                      })
                    }
                    placeholder="उदा. shiv-chalisa"
                    className="w-full px-3 py-2 rounded-xl border text-sm font-mono"
                    style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-parchment)" }}
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">मॉड्यूल (Category Module)</label>
                  <select
                    value={active.moduleId}
                    onChange={(e) => setActive({ ...active, moduleId: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border text-sm"
                    style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-parchment)" }}
                  >
                    {textModules.map((m) => (
                      <option key={m.id} value={m.slug}>
                        {m.title.hi} ({m.slug})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium">आराध्य / देवता</label>
                  <input
                    value={active.deity || ""}
                    onChange={(e) => setActive({ ...active, deity: e.target.value })}
                    placeholder="उदा. भगवान श्री शिव"
                    className="w-full px-3 py-2 rounded-xl border text-sm"
                    style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-parchment)" }}
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-medium">संक्षिप्त सार (Google व WhatsApp प्रीव्यू हेतु) *</label>
                <textarea
                  rows={2}
                  value={active.summary.hi}
                  onChange={(e) =>
                    setActive({ ...active, summary: { ...active.summary, hi: e.target.value } })
                  }
                  className="w-full px-3 py-2 rounded-xl border text-sm"
                  style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-parchment)" }}
                />
              </div>

              {/* Hero Image & Type Selector (वास्तविक छायाचित्र / रचनात्मक चित्रण) */}
              <div
                className="rounded-xl p-3.5 border space-y-3"
                style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-surface)" }}
              >
                <p className="text-xs font-semibold" style={{ color: "var(--ink-primary)" }}>
                  मुख्य चित्र एवं श्रेय प्रकार (Hero Image & Credit)
                </p>
                <p
                  className="text-[11px] rounded-lg px-2.5 py-1.5 border leading-relaxed"
                  style={{
                    backgroundColor: "var(--bg-parchment)",
                    borderColor: "var(--accent-brass)",
                    color: "var(--ink-secondary)",
                  }}
                >
                  <strong>कॉपीराइट नीति:</strong> केवल (१) अपनी/परिवार की मूल फ़ोटो, (२) Wikimedia Commons
                  (CC / Public Domain, साभार सहित), या (३) हमारी कलात्मक चित्रण शैली ही डालें — किसी अन्य
                  वेबसाइट का रैंडम इमेज URL न जोड़ें।
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                      चित्र पाथ या Wikimedia URL
                    </label>
                    <input
                      value={
                        active.heroImage?.publicPath ||
                        active.heroImage?.storagePath ||
                        active.heroImage?.externalUrl ||
                        ""
                      }
                      onChange={(e) => {
                        const val = e.target.value.trim();
                        if (!val) {
                          setActive({ ...active, heroImage: undefined });
                          return;
                        }
                        const isExternal = val.startsWith("http://") || val.startsWith("https://");
                        const isPublic = val.startsWith("/");
                        if (isExternal && !isApprovedWikimediaUrl(val)) {
                          setStatusMessage(
                            "अमान्य बाहरी लिंक: केवल Wikimedia Commons (commons.wikimedia.org / upload.wikimedia.org) की HTTPS छवियाँ ही स्वीकृत हैं।"
                          );
                        }
                        setActive({
                          ...active,
                          heroImage: {
                            publicPath: isPublic ? val : undefined,
                            externalUrl: isExternal ? val : undefined,
                            storagePath: !isPublic && !isExternal ? val : undefined,
                            alt: active.heroImage?.alt || { hi: active.title.hi || "भक्ति चित्र" },
                            caption: active.heroImage?.caption || { hi: active.title.hi || "" },
                            credit: active.heroImage?.credit,
                            license: active.heroImage?.license,
                            isRealPhoto: isExternal ? true : (active.heroImage?.isRealPhoto ?? false),
                            isAiGenerated: isExternal ? false : (active.heroImage?.isAiGenerated ?? true),
                          },
                        });
                      }}
                      placeholder="/images/deities/... या Wikimedia Commons URL"
                      className="w-full px-3 py-1.5 rounded-lg border text-xs"
                      style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-parchment)" }}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                      चित्र का प्रकार चुनें
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          active.heroImage &&
                          setActive({
                            ...active,
                            heroImage: {
                              ...active.heroImage,
                              isRealPhoto: true,
                              isAiGenerated: false,
                            },
                          })
                        }
                        disabled={!active.heroImage}
                        className="flex-1 px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer disabled:opacity-50"
                        style={{
                          backgroundColor: active.heroImage?.isRealPhoto
                            ? "var(--accent-kumkum)"
                            : "var(--bg-parchment)",
                          color: active.heroImage?.isRealPhoto ? "#FAF6EE" : "var(--ink-secondary)",
                          borderColor: "var(--border-subtle)",
                        }}
                      >
                        वास्तविक छायाचित्र
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          active.heroImage &&
                          setActive({
                            ...active,
                            heroImage: {
                              ...active.heroImage,
                              isRealPhoto: false,
                              isAiGenerated: true,
                            },
                          })
                        }
                        disabled={!active.heroImage}
                        className="flex-1 px-2.5 py-1.5 rounded-lg text-xs border cursor-pointer disabled:opacity-50"
                        style={{
                          backgroundColor: active.heroImage?.isAiGenerated
                            ? "var(--accent-kumkum)"
                            : "var(--bg-parchment)",
                          color: active.heroImage?.isAiGenerated ? "#FAF6EE" : "var(--ink-secondary)",
                          borderColor: "var(--border-subtle)",
                        }}
                      >
                        रचनात्मक / कलात्मक चित्रण
                      </button>
                    </div>
                  </div>
                </div>
                {active.heroImage && (
                  <div className="grid sm:grid-cols-2 gap-3 pt-1">
                    <div className="space-y-1">
                      <label className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                        साभार / स्रोत (Wikimedia / फ़ोटोग्राफ़र)
                      </label>
                      <input
                        value={active.heroImage.credit || ""}
                        onChange={(e) =>
                          setActive({
                            ...active,
                            heroImage: {
                              ...active.heroImage!,
                              credit: e.target.value || undefined,
                            },
                          })
                        }
                        placeholder="उदा. Wikimedia Commons / स्वयं का छायाचित्र"
                        className="w-full px-3 py-1.5 rounded-lg border text-xs"
                        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-parchment)" }}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                        लाइसेंस (CC / Public Domain)
                      </label>
                      <input
                        value={active.heroImage.license || ""}
                        onChange={(e) =>
                          setActive({
                            ...active,
                            heroImage: {
                              ...active.heroImage!,
                              license: e.target.value || undefined,
                            },
                          })
                        }
                        placeholder="उदा. CC BY-SA 4.0 / Public Domain"
                        className="w-full px-3 py-1.5 rounded-lg border text-xs"
                        style={{ borderColor: "var(--border-subtle)", backgroundColor: "var(--bg-parchment)" }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Dynamic Blocks Editor + Bulk Verse Paste */}
            <section className="rounded-2xl p-5 pothi-card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-pothi text-lg" style={{ color: "var(--accent-kumkum)" }}>
                  २. पाठ ब्लॉक संपादक (Dynamic Content Blocks)
                </h2>
                <button
                  type="button"
                  onClick={() => setShowBulkPaste((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border cursor-pointer"
                  style={{
                    borderColor: "var(--accent-brass)",
                    backgroundColor: "var(--bg-surface)",
                    color: "var(--ink-primary)",
                  }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>बल्क श्लोक/चौपाई पेस्ट (Bulk Paste)</span>
                </button>
              </div>

              {showBulkPaste && (
                <div className="rounded-xl p-4 sandal-surface space-y-2 text-xs">
                  <p style={{ color: "var(--ink-secondary)" }}>
                    सभी चौपाइयाँ या श्लोक एक साथ पेस्ट करें (प्रत्येक पद के बीच एक खाली लाइन छोड़ें):
                  </p>
                  <textarea
                    rows={5}
                    value={bulkPasteText}
                    onChange={(e) => setBulkPasteText(e.target.value)}
                    placeholder={"दोहा १...\n\nचौपाई १...\n\nचौपाई २..."}
                    className="w-full p-3 rounded-xl pothi-card text-sm"
                  />
                  <button
                    type="button"
                    onClick={handleBulkVerseSplit}
                    className="px-4 py-2 rounded-xl font-medium cursor-pointer"
                    style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                  >
                    सभी को अलग-अलग श्लोक ब्लॉक में बदलें
                  </button>
                </div>
              )}

              <div className="space-y-3">
                {active.blocks.map((block, idx) => (
                  <div
                    key={block.id}
                    className="rounded-xl p-4 border space-y-2.5"
                    style={{
                      backgroundColor: "var(--bg-parchment)",
                      borderColor: "var(--border-subtle)",
                    }}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold uppercase" style={{ color: "var(--accent-brass)" }}>
                        #{idx + 1} • {block.type}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveBlock(idx, -1)}
                          className="p-1 rounded border cursor-pointer"
                          style={{ borderColor: "var(--border-subtle)" }}
                          aria-label="ऊपर ले जाएँ"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveBlock(idx, 1)}
                          className="p-1 rounded border cursor-pointer"
                          style={{ borderColor: "var(--border-subtle)" }}
                          aria-label="नीचे ले जाएँ"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeBlock(idx)}
                          className="p-1 rounded border cursor-pointer text-red-700"
                          style={{ borderColor: "var(--border-subtle)" }}
                          aria-label="ब्लॉक हटाएँ"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {block.type === "verse_block" && (
                      <div className="space-y-2">
                        <input
                          value={block.label || ""}
                          onChange={(e) => updateBlock(idx, { ...block, label: e.target.value })}
                          placeholder="लेबल (उदा. दोहा १ / चौपाई १)"
                          className="w-full px-3 py-1.5 rounded-lg border text-xs pothi-card"
                        />
                        <textarea
                          rows={2}
                          value={block.originalText}
                          onChange={(e) =>
                            updateBlock(idx, { ...block, originalText: e.target.value })
                          }
                          placeholder="मूल श्लोक / चौपाई..."
                          className="w-full px-3 py-2 rounded-lg border text-sm font-pothi pothi-card"
                        />
                        <textarea
                          rows={2}
                          value={block.meaning?.hi || ""}
                          onChange={(e) =>
                            updateBlock(idx, {
                              ...block,
                              meaning: { ...block.meaning, hi: e.target.value },
                            })
                          }
                          placeholder="सरल हिंदी भावार्थ..."
                          className="w-full px-3 py-2 rounded-lg border text-xs pothi-card"
                        />
                      </div>
                    )}

                    {block.type === "rich_text" && (
                      <div className="space-y-2">
                        <input
                          value={block.heading?.hi || ""}
                          onChange={(e) =>
                            updateBlock(idx, {
                              ...block,
                              heading: { ...block.heading, hi: e.target.value },
                            })
                          }
                          placeholder="उपशीर्षक (उदा. परिचय)"
                          className="w-full px-3 py-1.5 rounded-lg border text-xs pothi-card"
                        />
                        <textarea
                          rows={3}
                          value={block.body.hi}
                          onChange={(e) =>
                            updateBlock(idx, {
                              ...block,
                              body: { ...block.body, hi: e.target.value },
                            })
                          }
                          placeholder="हिंदी विवरण..."
                          className="w-full px-3 py-2 rounded-lg border text-sm pothi-card"
                        />
                      </div>
                    )}

                    {block.type === "callout" && (
                      <div className="space-y-2">
                        <input
                          value={block.title.hi}
                          onChange={(e) =>
                            updateBlock(idx, {
                              ...block,
                              title: { ...block.title, hi: e.target.value },
                            })
                          }
                          placeholder="विशेष सूचना शीर्षक"
                          className="w-full px-3 py-1.5 rounded-lg border text-xs pothi-card"
                        />
                        <textarea
                          rows={2}
                          value={block.body.hi}
                          onChange={(e) =>
                            updateBlock(idx, {
                              ...block,
                              body: { ...block.body, hi: e.target.value },
                            })
                          }
                          placeholder="पाठ विधि या विशेष महत्व..."
                          className="w-full px-3 py-2 rounded-lg border text-sm pothi-card"
                        />
                      </div>
                    )}

                    {block.type === "references" && (
                      <div className="space-y-2">
                        {block.items.map((ref, rIdx) => (
                          <div key={rIdx} className="grid gap-2 sm:grid-cols-2">
                            <input
                              value={ref.title}
                              onChange={(e) => {
                                const nextItems = [...block.items];
                                nextItems[rIdx] = { ...ref, title: e.target.value };
                                updateBlock(idx, { ...block, items: nextItems });
                              }}
                              placeholder="संदर्भ ग्रंथ / वेबसाइट नाम"
                              className="px-3 py-1.5 rounded-lg border text-xs pothi-card"
                            />
                            <input
                              value={ref.url || ""}
                              onChange={(e) => {
                                const nextItems = [...block.items];
                                nextItems[rIdx] = { ...ref, url: e.target.value };
                                updateBlock(idx, { ...block, items: nextItems });
                              }}
                              placeholder="https://... (वैकल्पिक)"
                              className="px-3 py-1.5 rounded-lg border text-xs pothi-card"
                            />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Add Block Buttons */}
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => addBlock("verse_block")}
                  className="px-3 py-1.5 rounded-full text-xs border cursor-pointer"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  + श्लोक / चौपाई
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("rich_text")}
                  className="px-3 py-1.5 rounded-full text-xs border cursor-pointer"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  + परिचय / लेख
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("callout")}
                  className="px-3 py-1.5 rounded-full text-xs border cursor-pointer"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  + विशेष महत्व
                </button>
                <button
                  type="button"
                  onClick={() => addBlock("references")}
                  className="px-3 py-1.5 rounded-full text-xs border cursor-pointer"
                  style={{ borderColor: "var(--border-subtle)" }}
                >
                  + संदर्भ (References)
                </button>
              </div>
            </section>

            {/* Mandatory Verification Gate & Publish Bar */}
            <section className="rounded-2xl p-5 sandal-surface space-y-4">
              <h2 className="font-pothi text-lg flex items-center gap-2" style={{ color: "var(--ink-primary)" }}>
                <CheckCircle2 className="w-4 h-4" style={{ color: "var(--accent-brass)" }} />
                ३. प्रकाशन-पूर्व सत्यापन जाँच (Mandatory Pre-Publish Checklist)
              </h2>

              <div className="grid gap-2 sm:grid-cols-2 text-xs">
                {(
                  [
                    ["versesChecked", "मूल श्लोक एवं मात्राएँ विश्वसनीय स्रोत से जाँची गईं"],
                    ["meaningReviewed", "हिंदी भावार्थ मानव द्वारा सत्यापित किया गया"],
                    ["mediaTagged", "सभी चित्र सही रूप से टैग (AI / वास्तविक) किए गए"],
                    ["sourcesAdded", "प्रमाणित संदर्भ स्रोत जोड़ा गया है"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={active.verification.checklist[key]}
                      onChange={(e) =>
                        setActive({
                          ...active,
                          verification: {
                            ...active.verification,
                            checklist: {
                              ...active.verification.checklist,
                              [key]: e.target.checked,
                            },
                          },
                        })
                      }
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setViewMode("mobile_preview")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs border cursor-pointer pothi-card"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>पहले मोबाइल प्रीव्यू देखें</span>
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handlePersist("draft")}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs border cursor-pointer pothi-card"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>ड्राफ्ट सहेजें (Save Draft)</span>
                </button>

                <button
                  type="button"
                  disabled={saving || !allChecksPassed || userRole !== "admin"}
                  onClick={() => handlePersist("published")}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full text-xs font-medium cursor-pointer disabled:opacity-45"
                  style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                  title={
                    userRole !== "admin"
                      ? "केवल Admin भूमिका वाले उपयोगकर्ता ही लाइव प्रकाशित कर सकते हैं"
                      : "लाइव प्रकाशित करें"
                  }
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>लाइव प्रकाशित करें (Publish)</span>
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
      )}
    </div>
  );
}
