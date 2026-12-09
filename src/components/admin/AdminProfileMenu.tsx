"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut, updateProfile, type User } from "firebase/auth";
import {
  Check,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Mail,
  Pencil,
  ShieldCheck,
  UserCircle2,
  X,
} from "lucide-react";
import { getFirebaseAuth } from "@/lib/firebase/client";

interface AdminProfileMenuProps {
  user: User;
  role: "admin" | "editor";
  /** Show direct link back to /admin inside dropdown (useful on public pages) */
  showOpenCmsLink?: boolean;
  /** Compact variant matches dark top AdminSessionBar; default matches light Pothi CMS header */
  variant?: "light" | "dark";
}

function getInitials(name: string, email: string): string {
  const source = (name || email || "A").trim();
  const words = source.split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

/**
 * Shared profile avatar + details dropdown for authenticated CMS admins/editors.
 * Displays profile picture/monogram, editable display name, login ID (email), role badge, and Logout.
 */
export function AdminProfileMenu({
  user,
  role,
  showOpenCmsLink = false,
  variant = "light",
}: AdminProfileMenuProps) {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const defaultLabel =
    role === "admin" ? "दिव्य प्रभा वाणी एडमिन" : "दिव्य प्रभा वाणी संपादक";
  const [open, setOpen] = useState(false);
  const [displayName, setDisplayName] = useState(user.displayName || defaultLabel);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(user.displayName || defaultLabel);
  const [savingName, setSavingName] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const resolved = user.displayName || defaultLabel;
    setDisplayName(resolved);
    setDraftName(resolved);
  }, [user.displayName, defaultLabel]);

  useEffect(() => {
    if (!open) return;
    function handleOutsideClick(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setEditingName(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        setEditingName(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  async function handleSaveName(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = draftName.trim();
    if (!trimmed || savingName) return;
    setSavingName(true);
    try {
      await updateProfile(user, { displayName: trimmed });
      setDisplayName(trimmed);
      setEditingName(false);
    } finally {
      setSavingName(false);
    }
  }

  async function handleLogout() {
    const auth = getFirebaseAuth();
    if (!auth || signingOut) return;
    setSigningOut(true);
    try {
      await signOut(auth);
      setOpen(false);
      router.replace("/admin/logged-out");
    } finally {
      setSigningOut(false);
    }
  }

  const email = user.email ?? "";
  const initials = getInitials(user.displayName || "", email);
  const isDark = variant === "dark";

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-label="प्रोफ़ाइल व लॉगआउट विकल्प"
        className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full border cursor-pointer transition-opacity hover:opacity-90"
        style={
          isDark
            ? {
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                borderColor: "rgba(230, 194, 122, 0.45)",
                color: "#FAF6EE",
              }
            : {
                backgroundColor: "var(--bg-elevated)",
                borderColor: "var(--accent-brass)",
                color: "var(--ink-primary)",
              }
        }
      >
        {user.photoURL ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.photoURL}
            alt={displayName}
            className="w-7 h-7 rounded-full object-cover border"
            style={{ borderColor: "var(--accent-brass)" }}
          />
        ) : (
          <span
            className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold shrink-0 border"
            style={{
              backgroundColor: isDark ? "#E6C27A" : "var(--accent-kumkum)",
              color: isDark ? "#2B1810" : "#FAF6EE",
              borderColor: isDark ? "#FAF6EE" : "var(--accent-brass)",
            }}
            aria-hidden="true"
          >
            {initials}
          </span>
        )}
        <span className="text-xs font-medium max-w-[140px] truncate">{displayName}</span>
        <ChevronDown
          className={`w-3.5 h-3.5 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="एडमिन प्रोफ़ाइल विवरण"
          className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl p-4 shadow-xl border z-[60] space-y-3.5 text-left"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--accent-brass)",
            color: "var(--ink-primary)",
          }}
        >
          {/* Header: Avatar + Name + Role */}
          <div className="flex items-start gap-3">
            {user.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.photoURL}
                alt={displayName}
                className="w-12 h-12 rounded-full object-cover border shrink-0"
                style={{ borderColor: "var(--accent-brass)" }}
              />
            ) : (
              <div
                className="w-12 h-12 rounded-full flex items-center justify-center text-base font-semibold shrink-0 border"
                style={{
                  backgroundColor: "var(--accent-kumkum)",
                  color: "#FAF6EE",
                  borderColor: "var(--accent-brass)",
                }}
              >
                {initials}
              </div>
            )}

            <div className="min-w-0 flex-1 space-y-1">
              {!editingName ? (
                <div className="flex items-center gap-1.5">
                  <p className="font-pothi text-base leading-tight truncate">{displayName}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(displayName);
                      setEditingName(true);
                    }}
                    title="नाम बदलें"
                    aria-label="नाम बदलें"
                    className="p-1 rounded-full hover:opacity-80 cursor-pointer shrink-0"
                    style={{ color: "var(--accent-kumkum)" }}
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSaveName} className="flex items-center gap-1">
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    placeholder="आपका नाम"
                    maxLength={40}
                    autoFocus
                    className="w-full px-2 py-1 rounded-lg border text-xs"
                    style={{
                      backgroundColor: "var(--bg-parchment)",
                      borderColor: "var(--accent-brass)",
                      color: "var(--ink-primary)",
                    }}
                  />
                  <button
                    type="submit"
                    disabled={savingName}
                    aria-label="नाम सहेजें"
                    className="p-1.5 rounded-lg cursor-pointer shrink-0"
                    style={{ backgroundColor: "var(--accent-kumkum)", color: "#FAF6EE" }}
                  >
                    <Check className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingName(false)}
                    aria-label="रद्द करें"
                    className="p-1.5 rounded-lg border cursor-pointer shrink-0"
                    style={{ borderColor: "var(--border-subtle)", color: "var(--ink-muted)" }}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </form>
              )}

              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  color: "var(--accent-kumkum)",
                }}
              >
                <ShieldCheck className="w-3 h-3" />
                {role === "admin" ? "मुख्य व्यवस्थापक (Admin)" : "संपादक (Editor)"}
              </span>
            </div>
          </div>

          {/* Account Details Box */}
          <div
            className="rounded-xl p-3 space-y-2 text-xs border"
            style={{
              backgroundColor: "var(--bg-parchment)",
              borderColor: "var(--border-subtle)",
            }}
          >
            <div className="flex items-center gap-2 min-w-0">
              <UserCircle2 className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--accent-brass)" }} />
              <div className="min-w-0">
                <span className="block text-[10px]" style={{ color: "var(--ink-muted)" }}>
                  नाम (Name)
                </span>
                <span className="block font-medium truncate">{displayName}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 min-w-0">
              <Mail className="w-3.5 h-3.5 shrink-0" style={{ color: "var(--accent-brass)" }} />
              <div className="min-w-0">
                <span className="block text-[10px]" style={{ color: "var(--ink-muted)" }}>
                  लॉगिन आईडी (Login ID)
                </span>
                <span className="block font-medium truncate">{email || "—"}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="space-y-2 pt-0.5">
            {showOpenCmsLink && (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="w-full py-2 px-3 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 border transition-opacity hover:opacity-90"
                style={{
                  backgroundColor: "var(--bg-surface)",
                  borderColor: "var(--accent-brass)",
                  color: "var(--ink-primary)",
                }}
              >
                <LayoutDashboard className="w-3.5 h-3.5" style={{ color: "var(--accent-kumkum)" }} />
                <span>CMS कार्यक्षेत्र खोलें</span>
              </Link>
            )}

            <button
              type="button"
              onClick={handleLogout}
              disabled={signingOut}
              className="w-full py-2.5 px-3 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-opacity hover:opacity-95 disabled:opacity-60"
              style={{
                backgroundColor: "#8B1E1E",
                color: "#FAF6EE",
              }}
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{signingOut ? "लॉगआउट हो रहा है..." : "लॉगआउट (Logout)"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
