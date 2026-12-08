# तीर्थ प्रभा वाणी — TirthPrabhaVani

> **शुद्ध हिंदी भक्ति पाठ, स्तोत्र, आरती, पावन तीर्थ इतिहास एवं संत परंपरा का शांत, मोबाइल-प्रथम डिजिटल मंच।**  
> A mobile-first, SEO-friendly Progressive Web App (PWA) and portable Firebase CMS for Indian spirituality and heritage.

---

## Key Design & Engineering Principles

1. **Authentic Spiritual Aesthetic (Not Generic AI UI):**
   - **Pothi (Day Manuscript) Mode** — Warm ivory parchment (`#FAF6EE`), soft sandalwood surfaces, restrained kumkum/vermilion (`#8E281B`), and antique temple brass (`#B28228`).
   - **Sandhya (Night Diya) Mode** — Warm obsidian (`#15110E`) with gentle diya-amber typography (`#EFE2CC`) for early-morning and evening *path*.
   - **Devanagari-First Typography** — *Tiro Devanagari Hindi* + *Noto Sans Devanagari* with `2.05` verse line-height so *matras* and *anusvaras* never clip.
2. **Direct-from-Google Mobile Experience:**
   - Every published page gets a clean, permanent, server-rendered URL (`/chalisa/hanuman-chalisa`, `/stotra/ganapati-atharvashirsha`, `/temples/trimbakeshwar`) with Schema.org JSON-LD and dynamic `sitemap.xml`.
   - Zero compulsory login — bookmarks and theme preferences work locally on the user's device.
3. **Hindi-First Now, Multilingual-Ready Later:**
   - The Admin CMS shows clean Hindi fields today, while Firestore stores text in `{ hi, mr?, en?, sa? }` maps so adding Marathi or English later requires **zero database migration**.
4. **Phase 1 Text & Heritage, Phase 2+ Music & Video Ready:**
   - Phase 1 ships without audio/video overhead, while the Zod schemas (`audio_block`, `video_block`, `media_tracks`) and dormant modules (`meditation`, `music` with `isActive: false`) are ready to turn on anytime.
5. **100% Portable Across Firebase Accounts:**
   - Zero hardcoded Firebase project IDs, credentials, or personal emails in code or security rules.
   - All media references use **relative storage paths** (`media/chalisa/hanuman.webp`) resolved from `.env`.
   - Built-in JSON export/import scripts (`npm run db:export` / `npm run db:import`) allow migrating to a brand-new Firebase Console account in minutes.

---

## Project Structure

```text
.
├── .github/
│   ├── workflows/ci.yml              # Automated Typecheck + Next.js Build CI
│   ├── ISSUE_TEMPLATE/               # Matra/Content Correction & Feature templates
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── CODEOWNERS
├── public/
│   ├── icons/icon.svg                # Sacred lotus & diya PWA icon
│   ├── manifest.webmanifest          # Installable PWA manifest
│   └── sw.js                         # Offline-ready Service Worker
├── scripts/
│   ├── firebase-admin.ts             # Portable Firebase Admin SDK helper
│   ├── seed-firestore.ts             # Seeds verified Hindi starter content
│   ├── export-firestore.ts           # Full JSON backup of all collections
│   ├── import-firestore.ts           # Restores JSON backup into any Firebase project
│   └── set-admin.ts                  # Grants admin/editor custom claim by email
├── src/
│   ├── app/
│   │   ├── page.tsx                  # Home (Daily Shloka, Modules, Featured, Temples)
│   │   ├── library/page.tsx          # Searchable Hindi spiritual library
│   │   ├── [module]/[slug]/page.tsx  # Direct SEO reading screen (Chalisa/Stotra/Aarti)
│   │   ├── temples/                  # Temple Explorer + History vs Legends detail page
│   │   ├── saints/                   # Saints & Guru Parampara pages
│   │   ├── saved/page.tsx            # Local device bookmarks (no login required)
│   │   ├── disclaimer/page.tsx       # Spiritual Disclaimer, AI Disclosure, Copyright, Privacy
│   │   ├── admin/page.tsx            # Protected Admin CMS (Draft -> Preview -> Publish)
│   │   ├── sitemap.ts & robots.ts    # Dynamic Google SEO sitemap
│   ├── components/
│   │   ├── admin/AdminCmsWorkspace.tsx
│   │   ├── layout/                   # SiteHeader, SiteFooter, MobileBottomNav
│   │   ├── providers/ThemeProvider.tsx
│   │   └── spiritual/                # ReadingExperience, LibraryBrowser, OrnamentDivider
│   └── lib/
│       ├── schemas/spiritual.ts      # Canonical Zod schemas (all 7 collections + blocks)
│       ├── firebase/                 # Portable client & relative media URL resolver
│       ├── data/repository.ts        # Firestore repository with graceful starter fallback
│       └── seed/starter-data.ts      # Verified Hindi starter dataset
├── firestore.rules                   # RBAC + Verified-only publish + DoS-bounded rules
├── firestore.indexes.json            # Composite Firestore indexes
├── storage.rules                     # Portable media storage rules
├── firebase.json                     # Firebase CLI configuration
└── apphosting.yaml                   # Firebase App Hosting (Next.js SSR/ISR) config
```

---

## Firestore Schema Overview

| Collection | Purpose | Public Read Rule |
| :--- | :--- | :--- |
| `modules/{moduleId}` | Dynamic platform modules (`isActive` toggleable in CMS) | `isActive == true` |
| `categories/{categoryId}` | Dynamic categories (e.g., *108 Names of Shiva* added without code) | `isActive == true` |
| `contents/{slug}` | Chalisa, Stotra, Aarti, Mantra, Stories with ordered `blocks[]` | `status == "published"` |
| `contents/{slug}/sections/{id}` | Subcollection for long scriptures (Gita, Ramayana) to stay well under 1 MB | Parent `status == "published"` |
| `temples/{slug}` | Temple heritage (`documentedHistory` strictly separated from `legendsAndBeliefs`) | `status == "published"` |
| `saints/{slug}` | Saint biographies & teachings | `status == "published"` |
| `daily_feed/{YYYY-MM-DD}` | Daily shloka & reflection | `status == "published"` |
| `media_tracks/{slug}` | *(Phase 2+)* Guided meditation & spiritual music metadata | `status == "published"` |
| `users/{uid}/...` | *(Optional)* Cross-device bookmarks & jaap/meditation logs | Owner-only (`auth.uid == uid`) |

---

## Local Development Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your Firebase project keys:
```bash
cp .env.example .env.local
```

### 3. Run Locally
```bash
npm run dev
```
Open `http://localhost:3000` (Public PWA) and `http://localhost:3000/admin` (Admin CMS).

---

## Firebase Setup & Admin Activation

1. In the **Firebase Console** (`tirthvani-app` or any new project):
   - Enable **Cloud Firestore** (Production mode).
   - Enable **Authentication → Email/Password** and create your admin user account.
   - Enable **Storage** (when ready to upload custom artwork/photos).
2. Deploy Security Rules & Indexes:
   ```bash
   npx firebase-tools deploy --only firestore:rules,firestore:indexes,storage
   ```
3. Download a Firebase Service Account JSON to `./service-account.json` (ignored by Git) and set `GOOGLE_APPLICATION_CREDENTIALS=./service-account.json` in `.env.local`.
4. Grant yourself the `admin` role and seed the verified Hindi starter content:
   ```bash
   npm run admin:grant -- your-email@example.com admin
   npm run db:seed
   ```

---

## Editorial Workflow (Input → Check → Publish)

1. Open `/admin` and sign in with your Firebase Admin account.
2. Create or edit a text, or use **बल्क श्लोक/चौपाई पेस्ट (Bulk Paste)** to paste an entire Chalisa/Stotra and split it automatically into editable verse cards.
3. Click **मोबाइल प्रीव्यू (Mobile Preview)** or **डेस्कटॉप (Desktop Preview)** to inspect the exact public layout, Devanagari line breaks, and Day/Night themes before publishing.
4. Tick all 4 items in the **Pre-Publish Verification Checklist** (enforced in both the UI and `firestore.rules`).
5. Click **लाइव प्रकाशित करें (Publish)** — the page goes live immediately at its direct SEO URL.

---

## Migrating to a New Firebase Account (Zero-Glitch Portability)

If you ever want to transfer TirthPrabhaVani to a new Firebase Console login:
1. Export all content from the old project:
   ```bash
   npm run db:export
   ```
2. Create a new Firebase project under the new Google account and update `.env.local` + `.firebaserc`.
3. Deploy rules & indexes to the new project:
   ```bash
   npx firebase-tools deploy --only firestore:rules,firestore:indexes,storage
   ```
4. Import your backup and grant the new admin email:
   ```bash
   npm run db:import -- ./backups/<latest-backup>.json
   npm run admin:grant -- new-admin@example.com admin
   ```
5. Copy the `media/` folder in Cloud Storage (if used). Because Firestore stores **relative paths**, every image and audio link works immediately with zero broken URLs.

---

## Publishing with an Official Domain (`.in` / `.com`)

1. Push this repository to **GitHub**.
2. Connect the GitHub repo to **Firebase App Hosting** (or **Vercel**) and add the `.env` variables in the hosting dashboard.
3. Register your domain (e.g., `tirthprabhavani.in`) via Cloudflare, GoDaddy, Namecheap, or BigRock.
4. Add the custom domain in App Hosting / Vercel and paste the provided `A` / `CNAME` / `TXT` DNS records into your domain registrar — HTTPS activates automatically.
5. Verify the domain in **Google Search Console** and submit `https://tirthprabhavani.in/sitemap.xml`.

---

## Editorial & Copyright Integrity

- Original classical scriptures and traditional verses are Public Domain.
- Hindi *bhavarth*, summaries, and historical narratives must be written originally and human-verified before publishing.
- AI-generated illustrations must always be tagged `isAiGenerated: true` (*कलात्मक चित्रण*) and never presented as real temple photographs.
- Temple pages strictly separate **Documented History** from **Traditional Legends & Beliefs**.
