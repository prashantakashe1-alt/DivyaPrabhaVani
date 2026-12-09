# Media & Image Copyright Policy — DivyaPrabhaVani (दिव्य प्रभा वाणी)

**Permanent Policy (Must Be Followed Strictly Across All Pages, CMS Entries, Temples, Saints & Articles):**

> **NEVER use random images or direct URLs copied from other websites, temple trust sites, news portals, or blogs without explicit legal right.**

## Approved Image Sources Only (Strict 3-Source Rule)

1. **Personal / Family / Devotee Original Photographs (`isRealPhoto: true`, `isAiGenerated: false`)**
   - Photographs captured directly by our team, family members, or devotees with permission (e.g., `/images/deities/jyeshtha-gauri-original.jpg`).
   - Display badge: **`वास्तविक छायाचित्र`**.

2. **Wikimedia Commons Free-License / Public Domain Photographs (`isRealPhoto: true`, `isAiGenerated: false`)**
   - Authentic photographs of temples (Shegaon Gajanan Maharaj Temple, 12 Jyotirlingas, Ashtavinayak, Char Dham, etc.) and historical/public-domain saint images sourced exclusively from **Wikimedia Commons** (`commons.wikimedia.org` / `upload.wikimedia.org`) under **CC BY / CC BY-SA / Public Domain** licenses.
   - **Mandatory:** Always fill in `credit` (author / Wikimedia Commons attribution) and `license` (e.g., `CC BY-SA 4.0` or `Public Domain`) so attribution displays clearly beneath the image.

3. **DivyaPrabhaVani Custom Artistic Visuals (`isAiGenerated: true`, `isRealPhoto: false`)**
   - Bespoke serene visuals created specifically for DivyaPrabhaVani where no free-licensed or personal real photograph is available.
   - **Mandatory:** Always label clearly with **`कलात्मक चित्रण`** (`badgeArtistic`) for full transparency and copyright safety.

## Technical & CMS Guardrails
- Public CSP (`firebase.json`) restricts external image loading (`img-src`).
- CMS (`/admin` in `AdminCmsWorkspace.tsx`) validates that any external URL (`externalUrl`), if ever supplied, comes only from verified Wikimedia domains (`commons.wikimedia.org` / `upload.wikimedia.org`) and reminds editors of this 3-source policy alongside `credit` and `license` fields.
