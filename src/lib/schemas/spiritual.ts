import { z } from "zod";

/**
 * DivyaPrabhaVani (दिव्य प्रभा वाणी) — Canonical Zod Schemas
 *
 * Design principles:
 * 1. Hindi-first today (hi required), multilingual-ready (mr, en, sa optional)
 *    with ZERO database migration when adding new languages later.
 * 2. 100% Portable across Firebase accounts/projects: media uses relative
 *    storagePath (e.g. "media/chalisa/hanuman.webp") instead of hardcoded URLs.
 * 3. Phase 1 focuses on Text, Devotional Artwork, Temples & Saints;
 *    audio_block, video_block, and media_tracks are pre-modeled for Phase 2+.
 */

export const LocaleSchema = z.enum(["hi", "mr", "en", "sa"]);
export type Locale = z.infer<typeof LocaleSchema>;

export const LocalizedStringSchema = z.object({
  hi: z.string().min(1, "हिंदी पाठ आवश्यक है (Hindi text is required)"),
  mr: z.string().optional(),
  en: z.string().optional(),
  sa: z.string().optional(),
});
export type LocalizedString = z.infer<typeof LocalizedStringSchema>;

export const OptionalLocalizedStringSchema = z.object({
  hi: z.string().optional(),
  mr: z.string().optional(),
  en: z.string().optional(),
  sa: z.string().optional(),
});
export type OptionalLocalizedString = z.infer<typeof OptionalLocalizedStringSchema>;

export const PublishStatusSchema = z.enum([
  "draft",
  "in_review",
  "published",
  "archived",
]);
export type PublishStatus = z.infer<typeof PublishStatusSchema>;

export const MediaAssetSchema = z.object({
  /** Relative Firebase Storage path, e.g. "media/chalisa/hanuman-hero.webp" */
  storagePath: z.string().optional(),
  /** Relative static asset path in public/, e.g. "/images/deities/shri-ganesh.jpg" */
  publicPath: z.string().optional(),
  /** Optional verified external URL (e.g. Wikimedia Commons CC-BY photo) */
  externalUrl: z.string().url().optional(),
  alt: LocalizedStringSchema,
  caption: OptionalLocalizedStringSchema.optional(),
  /** Mandatory transparency: true for AI artwork, false for real photography */
  isAiGenerated: z.boolean().default(false),
  isRealPhoto: z.boolean().default(false),
  credit: z.string().optional(),
  license: z.string().optional(),
});
export type MediaAsset = z.infer<typeof MediaAssetSchema>;

export const SourceReferenceSchema = z.object({
  title: z.string().min(1),
  author: z.string().optional(),
  url: z.string().url().optional().or(z.literal("")),
});
export type SourceReference = z.infer<typeof SourceReferenceSchema>;

export const VerificationChecklistSchema = z.object({
  versesChecked: z.boolean().default(false),
  meaningReviewed: z.boolean().default(false),
  mediaTagged: z.boolean().default(false),
  sourcesAdded: z.boolean().default(false),
  historySeparated: z.boolean().default(true),
});
export type VerificationChecklist = z.infer<typeof VerificationChecklistSchema>;

export const VerificationSchema = z.object({
  isVerified: z.boolean().default(false),
  verifiedBy: z.string().optional(),
  verifiedAt: z.string().optional(),
  reviewNotes: z.string().optional(),
  checklist: VerificationChecklistSchema.default({
    versesChecked: false,
    meaningReviewed: false,
    mediaTagged: false,
    sourcesAdded: false,
    historySeparated: true,
  }),
  sources: z.array(SourceReferenceSchema).default([]),
});
export type Verification = z.infer<typeof VerificationSchema>;

export const SeoMetadataSchema = z.object({
  metaTitle: LocalizedStringSchema.optional(),
  metaDescription: LocalizedStringSchema.optional(),
  keywords: z.array(z.string()).default([]),
});
export type SeoMetadata = z.infer<typeof SeoMetadataSchema>;

// -----------------------------------------------------------------------------
// Dynamic CMS Content Blocks
// -----------------------------------------------------------------------------

export const VerseBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("verse_block"),
  label: z.string().optional(), // e.g., "दोहा", "चौपाई १", "श्लोक १"
  originalText: z.string().min(1, "मूल श्लोक/चौपाई आवश्यक है"),
  pronunciationHint: z.string().optional(),
  transliteration: z.string().optional(),
  meaning: OptionalLocalizedStringSchema.optional(),
  // Future Phase 2 audio sync fields
  audioStartSec: z.number().nonnegative().optional(),
  audioEndSec: z.number().nonnegative().optional(),
});

export const RichTextBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("rich_text"),
  heading: OptionalLocalizedStringSchema.optional(),
  body: LocalizedStringSchema,
});

export const IllustrationBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("illustration"),
  media: MediaAssetSchema,
});

export const CalloutBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("callout"),
  variant: z.enum(["significance", "timing", "note"]).default("significance"),
  title: LocalizedStringSchema,
  body: LocalizedStringSchema,
});

export const ReferencesBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("references"),
  items: z.array(SourceReferenceSchema).min(1),
});

// Future Phase 2+ Media Blocks (schema ready, UI dormant in Phase 1)
export const AudioBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("audio_block"),
  title: LocalizedStringSchema,
  storagePath: z.string().min(1),
  durationSec: z.number().positive().optional(),
  narrator: z.string().optional(),
  isAiGenerated: z.boolean().default(false),
});

export const VideoBlockSchema = z.object({
  id: z.string().min(1),
  type: z.literal("video_block"),
  title: LocalizedStringSchema,
  storagePath: z.string().optional(),
  embedUrl: z.string().url().optional(),
  durationSec: z.number().positive().optional(),
});

export const ContentBlockSchema = z.discriminatedUnion("type", [
  VerseBlockSchema,
  RichTextBlockSchema,
  IllustrationBlockSchema,
  CalloutBlockSchema,
  ReferencesBlockSchema,
  AudioBlockSchema,
  VideoBlockSchema,
]);
export type ContentBlock = z.infer<typeof ContentBlockSchema>;

// -----------------------------------------------------------------------------
// Collection 1: modules/{moduleId}
// -----------------------------------------------------------------------------

export const ModuleContentTypeSchema = z.enum([
  "devotional_text",
  "temple",
  "saint",
  "meditation",
  "music",
  "scripture",
  "article",
]);

export const SpiritualModuleSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  contentType: ModuleContentTypeSchema,
  order: z.number().int().nonnegative(),
  isActive: z.boolean().default(true),
  phase: z.number().int().min(1).max(5).default(1),
  icon: z.string().default("book"),
  title: LocalizedStringSchema,
  description: LocalizedStringSchema,
});
export type SpiritualModule = z.infer<typeof SpiritualModuleSchema>;

// -----------------------------------------------------------------------------
// Collection 2: categories/{categoryId}
// -----------------------------------------------------------------------------

export const CategorySchema = z.object({
  id: z.string().min(1),
  moduleId: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  deityTag: z.string().optional(),
  order: z.number().int().nonnegative().default(0),
  isActive: z.boolean().default(true),
  title: LocalizedStringSchema,
  description: OptionalLocalizedStringSchema.optional(),
});
export type Category = z.infer<typeof CategorySchema>;

// -----------------------------------------------------------------------------
// Collection 3: contents/{contentId}
// Universal expandable document for Chalisa, Stotra, Aarti, Mantra, Stories, Practices
// -----------------------------------------------------------------------------

export const ContentItemSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/, "Slug में केवल छोटे अंग्रेजी अक्षर, अंक और '-' हों"),
  moduleId: z.string().min(1),
  categoryIds: z.array(z.string()).default([]),
  deity: z.string().optional(),
  ritualSlot: z.array(z.enum(["arunodaya", "sandhya"])).default([]),
  relatedSaintSlug: z.string().optional(),
  relatedTempleSlug: z.string().optional(),
  order: z.number().int().nonnegative().default(0),
  status: PublishStatusSchema.default("draft"),
  availableLocales: z.array(LocaleSchema).default(["hi"]),
  title: LocalizedStringSchema,
  subtitle: OptionalLocalizedStringSchema.optional(),
  summary: LocalizedStringSchema,
  heroImage: MediaAssetSchema.optional(),
  // Future Phase 2 audio slot
  primaryAudio: z
    .object({
      storagePath: z.string(),
      durationSec: z.number().positive().optional(),
      narrator: z.string().optional(),
      isAiGenerated: z.boolean().default(false),
    })
    .optional(),
  readingTimeMin: z.number().int().positive().default(5),
  hasSubsections: z.boolean().default(false),
  blocks: z.array(ContentBlockSchema).default([]),
  verification: VerificationSchema,
  seo: SeoMetadataSchema.default({ keywords: [] }),
  createdAt: z.string(),
  updatedAt: z.string(),
  publishedAt: z.string().optional(),
});
export type ContentItem = z.infer<typeof ContentItemSchema>;

// -----------------------------------------------------------------------------
// Collection 4: temples/{templeId}
// -----------------------------------------------------------------------------

export const TempleSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  status: PublishStatusSchema.default("draft"),
  availableLocales: z.array(LocaleSchema).default(["hi"]),
  order: z.number().int().nonnegative().default(0),
  name: LocalizedStringSchema,
  deity: LocalizedStringSchema,
  summary: LocalizedStringSchema,
  location: z.object({
    state: z.string().min(1),
    district: z.string().min(1),
    city: z.string().min(1),
    address: z.string().optional(),
    googleMapsUrl: z.string().url().optional().or(z.literal("")),
  }),
  heroImage: MediaAssetSchema.optional(),
  gallery: z.array(MediaAssetSchema).default([]),
  /** Strictly separated from traditional legends for editorial integrity */
  documentedHistory: LocalizedStringSchema,
  legendsAndBeliefs: LocalizedStringSchema,
  architecture: OptionalLocalizedStringSchema.optional(),
  festivals: z
    .array(
      z.object({
        name: LocalizedStringSchema,
        timing: OptionalLocalizedStringSchema.optional(),
        significance: OptionalLocalizedStringSchema.optional(),
      })
    )
    .default([]),
  visitorInfo: z
    .object({
      timings: OptionalLocalizedStringSchema.optional(),
      howToReach: OptionalLocalizedStringSchema.optional(),
      officialWebsite: z.string().url().optional().or(z.literal("")),
    })
    .optional(),
  verification: VerificationSchema,
  seo: SeoMetadataSchema.default({ keywords: [] }),
  createdAt: z.string(),
  updatedAt: z.string(),
  publishedAt: z.string().optional(),
});
export type Temple = z.infer<typeof TempleSchema>;

// -----------------------------------------------------------------------------
// Collection 5: saints/{saintId}
// -----------------------------------------------------------------------------

export const SaintSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  status: PublishStatusSchema.default("draft"),
  availableLocales: z.array(LocaleSchema).default(["hi"]),
  order: z.number().int().nonnegative().default(0),
  name: LocalizedStringSchema,
  era: LocalizedStringSchema,
  samadhiLocation: OptionalLocalizedStringSchema.optional(),
  summary: LocalizedStringSchema,
  biography: LocalizedStringSchema,
  keyTeachings: z.array(LocalizedStringSchema).default([]),
  heroImage: MediaAssetSchema.optional(),
  verification: VerificationSchema,
  seo: SeoMetadataSchema.default({ keywords: [] }),
  createdAt: z.string(),
  updatedAt: z.string(),
  publishedAt: z.string().optional(),
});
export type Saint = z.infer<typeof SaintSchema>;

// -----------------------------------------------------------------------------
// Collection 6: daily_feed/{YYYY-MM-DD}
// -----------------------------------------------------------------------------

export const DailyFeedSchema = z.object({
  id: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  status: z.enum(["scheduled", "published"]).default("published"),
  shloka: z.object({
    original: z.string().min(1),
    meaning: LocalizedStringSchema,
    source: z.string().optional(),
  }),
  reflection: LocalizedStringSchema,
  featuredContentSlug: z.string().optional(),
  featuredModuleId: z.string().optional(),
});
export type DailyFeed = z.infer<typeof DailyFeedSchema>;

// -----------------------------------------------------------------------------
// Collection 7 (Phase 2+ Ready): media_tracks/{trackId}
// -----------------------------------------------------------------------------

export const MediaTrackSchema = z.object({
  id: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  status: PublishStatusSchema.default("draft"),
  kind: z.enum(["guided_meditation", "instrumental", "mantra_chant"]),
  title: LocalizedStringSchema,
  description: LocalizedStringSchema,
  storagePath: z.string().min(1),
  durationSec: z.number().positive(),
  isLoopable: z.boolean().default(false),
  aiDisclosure: z.object({
    isAiMusic: z.boolean().default(false),
    isAiVoice: z.boolean().default(false),
    licenseNote: z.string().optional(),
  }),
  tags: z.array(z.string()).default([]),
  createdAt: z.string(),
  publishedAt: z.string().optional(),
});
export type MediaTrack = z.infer<typeof MediaTrackSchema>;

/** Helper to safely resolve localized text with Hindi default fallback */
export function getLocalizedText(
  field: LocalizedString | OptionalLocalizedString | undefined,
  locale: Locale = "hi"
): string {
  if (!field) return "";
  return field[locale] || field.hi || field.sa || field.mr || field.en || "";
}
