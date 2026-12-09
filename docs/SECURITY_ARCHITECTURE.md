# DivyaPrabhaVani (दिव्य प्रभा वाणी) — Security Architecture & Hardening Memory

> Permanent project security reference for `d:\APPS_25.6.26\Webapp_PWA_SPIRITUAL` (`https://divyaprabhavani.web.app`).

---

## 1. Active Multi-Layer Security (Implemented & Live)

| Security Layer | Implementation | Protection Provided |
|---|---|---|
| **1. Static Export Architecture** | 100% static HTML/CSS/JS on Google Firebase Hosting CDN (`output: "export"`). No PHP, SQL, or server shell. | Eliminates SQL Injection, server RCE, file-upload shells, and CMS plugin exploits. |
| **2. Hardened HTTP Headers** (`firebase.json`) | `Content-Security-Policy (CSP)`, `Strict-Transport-Security (HSTS)`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`. | Blocks clickjacking, unauthorized script injection (XSS), camera/mic/geo abuse, and MITM downgrades. |
| **3. Firestore RBAC Rules** (`firestore.rules`) | Public read-only (`status == "published"`). Zero public writes/edits/deletes. Writes restricted strictly to Firebase Auth Custom Claim `role: "admin"` or `"editor"`. | Blocks unauthorized data tampering, deletion attacks, and client-side privilege escalation. |
| **4. Hidden Admin CMS** (`/admin`) | Excluded from header/footer, blocked in `robots.txt` + `noindex`, protected by Email/Password + server-verified Custom Claim. | Prevents casual discovery and automated admin-panel brute-forcing. |
| **5. Input & URL Sanitization** (`src/lib/security/sanitize.ts`) | `safeJsonLd()` escapes `<`, `>`, `&`, `\u2028`, `\u2029`; `isSafeHttpUrl()` blocks `javascript:`/`data:` links; strict Zod validation on CMS saves. | Prevents stored/reflected XSS and malicious link injection. |
| **6. Secrets Hygiene** (`.gitignore`) | Zero passwords or private keys in Git; `.env.local` and `service-account*.json` gitignored. | Prevents credential leaks in repository history. |
| **7. Firebase App Check Hook** (`src/lib/firebase/client.ts` + `ThemeProvider.tsx`) | Environment-driven `ReCaptchaEnterpriseProvider` via `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` (CSP already configured). | Ready to block bots/scrapers from calling Firestore/Storage directly as soon as site key is added. |
| **8. GitHub Automated Security** (`.github/dependabot.yml` & `.github/workflows/security-audit.yml`) | Weekly Dependabot PRs + automated secret-leak guard, `npm run typecheck`, and `npm audit --audit-level=high` on push/PR/weekly schedule. | Continuous supply-chain and secret-leak protection. |

---

## 2. Operational Hardening Checklist (Owner Action Items)
1. **Enable 2-Step Verification (2FA / Authenticator App)** on Google/Firebase Console, GitHub (`prashantakashe1-alt/tirthvani`), and Domain Registrar.
2. **Keep GitHub Repository Private** + enable **Branch Protection** on `main` + **Dependabot & Secret Scanning** alerts.
3. **Cloudflare Proxy + WAF + DDoS Protection** when connecting custom `.in` / `.com` domain.
4. **Activate Firebase App Check** in Firebase Console (reCAPTCHA Enterprise) and add `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` to `.env.local` / CI secrets.
5. **Set Google Cloud Billing Budget Alert** (e.g., ₹500–₹1,000/month) and periodically run `npm run db:export` (`scripts/export-firestore.ts`) for portable backups.
