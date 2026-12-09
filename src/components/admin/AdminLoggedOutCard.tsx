"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, Home, LogIn, XCircle } from "lucide-react";

/**
 * Confirmation view displayed after an admin or editor logs out of CMS.
 * Lets the admin clearly see the session has ended and close the browser window/tab.
 */
export function AdminLoggedOutCard() {
  const [closeBlocked, setCloseBlocked] = useState(false);

  function handleCloseWindow() {
    if (typeof window === "undefined") return;
    window.close();
    window.setTimeout(() => {
      if (!window.closed) {
        setCloseBlocked(true);
      }
    }, 180);
  }

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="rounded-3xl p-8 pothi-card text-center space-y-6">
        <div
          className="w-14 h-14 mx-auto rounded-full flex items-center justify-center border"
          style={{
            backgroundColor: "var(--bg-surface)",
            borderColor: "var(--accent-brass)",
            color: "var(--accent-kumkum)",
          }}
        >
          <CheckCircle2 className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1
            className="font-pothi text-2xl leading-snug"
            style={{ color: "var(--ink-primary)" }}
          >
            आप CMS से सफलतापूर्वक लॉगआउट हो चुके हैं
          </h1>
          <p className="text-sm leading-relaxed" style={{ color: "var(--ink-muted)" }}>
            आपका एडमिन सत्र सुरक्षित रूप से समाप्त कर दिया गया है। अब आप यह टैब या विंडो बंद कर सकते हैं।
          </p>
        </div>

        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={handleCloseWindow}
            className="w-full py-3 px-4 rounded-xl text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition-opacity hover:opacity-95"
            style={{
              backgroundColor: "var(--accent-kumkum)",
              color: "#FAF6EE",
            }}
          >
            <XCircle className="w-4 h-4" />
            <span>यह विंडो बंद करें</span>
          </button>

          {closeBlocked && (
            <p
              className="rounded-xl px-3.5 py-2.5 text-xs border leading-relaxed"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderColor: "var(--accent-brass)",
                color: "var(--ink-secondary)",
              }}
            >
              ब्राउज़र सुरक्षा के कारण यह टैब अपने-आप बंद नहीं हो सका। कृपया ऊपर टैब के{" "}
              <strong>×</strong> चिह्न पर क्लिक करें (या <strong>Ctrl + W</strong> दबाएँ)।
            </p>
          )}
        </div>

        <div
          className="pt-4 border-t flex flex-wrap items-center justify-center gap-4 text-xs"
          style={{ borderColor: "var(--border-subtle)" }}
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 hover:underline"
            style={{ color: "var(--ink-secondary)" }}
          >
            <Home className="w-3.5 h-3.5" />
            <span>मुख्य वेबसाइट पर जाएँ</span>
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 hover:underline"
            style={{ color: "var(--accent-kumkum)" }}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>पुनः CMS लॉगिन करें</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
