"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { LayoutDashboard, LogOut, ShieldCheck } from "lucide-react";
import { getFirebaseAuth } from "@/lib/firebase/client";

interface AdminSessionInfo {
  email: string;
  role: "admin" | "editor";
}

/**
 * Auth-gated floating/top session strip shown ONLY to authenticated admins/editors
 * when browsing public routes outside /admin. Returns null for public visitors.
 */
export function AdminSessionBar() {
  const pathname = usePathname();
  const router = useRouter();
  const [session, setSession] = useState<AdminSessionInfo | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) return;

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        setSession(null);
        return;
      }
      try {
        const token = await user.getIdTokenResult();
        const role = token.claims?.role;
        if (role === "admin" || role === "editor") {
          setSession({
            email: user.email ?? "",
            role,
          });
        } else {
          setSession(null);
        }
      } catch {
        setSession(null);
      }
    });

    return () => unsubscribe();
  }, []);

  // Hidden for all public visitors and hidden while already inside /admin CMS
  if (!session || pathname?.startsWith("/admin")) {
    return null;
  }

  async function handleLogout() {
    const auth = getFirebaseAuth();
    if (!auth || signingOut) return;
    setSigningOut(true);
    try {
      await signOut(auth);
      setSession(null);
      router.push("/admin/logged-out");
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div
      role="region"
      aria-label="Admin CMS Session"
      className="w-full border-b px-3 sm:px-6 py-2 text-xs z-50"
      style={{
        backgroundColor: "#3A2117",
        borderColor: "rgba(218, 179, 108, 0.35)",
        color: "#FAF6EE",
      }}
    >
      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldCheck className="w-4 h-4 shrink-0" style={{ color: "#E6C27A" }} />
          <span className="font-medium truncate">
            CMS {session.role === "admin" ? "Admin" : "Editor"}
            {session.email ? (
              <span className="hidden sm:inline opacity-80 font-normal">
                {" "}
                • {session.email}
              </span>
            ) : null}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-medium transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "#E6C27A",
              color: "#2B1810",
            }}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>CMS खोलें</span>
          </Link>

          <button
            type="button"
            onClick={handleLogout}
            disabled={signingOut}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border font-medium cursor-pointer transition-opacity hover:opacity-90 disabled:opacity-60"
            style={{
              borderColor: "rgba(250, 246, 238, 0.35)",
              color: "#FAF6EE",
              backgroundColor: "rgba(255, 255, 255, 0.08)",
            }}
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{signingOut ? "लॉगआउट..." : "लॉगआउट"}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
