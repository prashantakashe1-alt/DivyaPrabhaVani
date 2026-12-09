"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { LayoutDashboard, ShieldCheck } from "lucide-react";
import { getFirebaseAuth } from "@/lib/firebase/client";
import { AdminProfileMenu } from "@/components/admin/AdminProfileMenu";

interface AdminSessionInfo {
  user: User;
  role: "admin" | "editor";
}

/**
 * Auth-gated top session strip shown ONLY to authenticated admins/editors
 * when browsing public routes outside /admin. Returns null for public visitors.
 */
export function AdminSessionBar() {
  const pathname = usePathname();
  const [session, setSession] = useState<AdminSessionInfo | null>(null);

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
          setSession({ user, role });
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
            CMS {session.role === "admin" ? "Admin" : "Editor"} सत्र सक्रिय
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full font-medium transition-opacity hover:opacity-90"
            style={{
              backgroundColor: "#E6C27A",
              color: "#2B1810",
            }}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>CMS खोलें</span>
          </Link>

          <AdminProfileMenu
            user={session.user}
            role={session.role}
            showOpenCmsLink
            variant="dark"
          />
        </div>
      </div>
    </div>
  );
}
