import fs from "node:fs";
import path from "node:path";
import { STARTER_CONTENTS, STARTER_SAINTS, STARTER_TEMPLES } from "../src/lib/seed/starter-data";
import { DAILY_SHLOKAS } from "../src/lib/seed/daily-shlokas";
import { BAL_SANSKAR_ITEMS } from "../src/lib/seed/bal-sanskar-data";
import { getLocalizedText } from "../src/lib/schemas/spiritual";

/**
 * Exports all DivyaPrabhaVani website texts (Chalisas, Stotras, Aartis, Mantras,
 * Manohar Prasang, Temples, Saints, Daily Shlokas, Bal Sanskar) into a single
 * self-contained `content-catalog.json` for Local DPV Studio.
 */
const DEFAULT_OUT = path.resolve(
  process.cwd(),
  "..",
  "3.2_DPV_DATA_ For Social Media",
  "DPV Utsav Studio",
  "DPV_Festive Folder_Code",
  "data",
  "content-catalog.json"
);

function main() {
  const outPath = process.argv[2] ? path.resolve(process.argv[2]) : DEFAULT_OUT;
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const contents = STARTER_CONTENTS.filter((c) => c.status === "published").map((c) => ({
    id: c.id,
    slug: c.slug,
    moduleId: c.moduleId,
    deity: c.deity || "",
    ritualSlot: c.ritualSlot || [],
    categoryIds: c.categoryIds || [],
    title_hi: getLocalizedText(c.title, "hi"),
    title_mr: getLocalizedText(c.title, "mr"),
    subtitle_hi: getLocalizedText(c.subtitle, "hi"),
    summary_hi: getLocalizedText(c.summary, "hi"),
    heroImagePath: c.heroImage?.publicPath || c.heroImage?.externalUrl || "",
    blocks: c.blocks.map((b) => {
      if (b.type === "verse_block") {
        return {
          id: b.id,
          type: "verse_block",
          label: b.label || "",
          originalText: b.originalText || "",
          meaning_hi: getLocalizedText(b.meaning, "hi"),
        };
      }
      if (b.type === "rich_text") {
        return {
          id: b.id,
          type: "rich_text",
          heading_hi: getLocalizedText(b.heading, "hi"),
          body_hi: getLocalizedText(b.body, "hi"),
        };
      }
      return { id: b.id, type: b.type };
    }),
  }));

  const temples = STARTER_TEMPLES.filter((t) => t.status === "published").map((t) => ({
    id: t.id,
    slug: t.slug,
    name_hi: getLocalizedText(t.name, "hi"),
    deity_hi: getLocalizedText(t.deity, "hi"),
    city: t.location.city,
    state: t.location.state,
    summary_hi: getLocalizedText(t.summary, "hi"),
    history_hi: getLocalizedText(t.documentedHistory, "hi"),
    legends_hi: getLocalizedText(t.legendsAndBeliefs, "hi"),
  }));

  const saints = STARTER_SAINTS.filter((s) => s.status === "published").map((s) => ({
    id: s.id,
    slug: s.slug,
    name_hi: getLocalizedText(s.name, "hi"),
    era_hi: getLocalizedText(s.era, "hi"),
    summary_hi: getLocalizedText(s.summary, "hi"),
    biography_hi: getLocalizedText(s.biography, "hi"),
    teachings_hi: s.keyTeachings.map((k) => getLocalizedText(k, "hi")),
  }));

  const catalog = {
    version: 1,
    generatedAt: new Date().toISOString(),
    counts: {
      contents: contents.length,
      temples: temples.length,
      saints: saints.length,
      shlokas: DAILY_SHLOKAS.length,
      balSanskar: BAL_SANSKAR_ITEMS.length,
    },
    contents,
    temples,
    saints,
    dailyShlokas: DAILY_SHLOKAS,
    balSanskar: BAL_SANSKAR_ITEMS.map((b) => ({
      id: b.id,
      title: b.title,
      sanskrit: b.sanskrit || "",
      summary: b.summary || "",
      lesson: b.practiceOrLesson || "",
    })),
  };

  fs.writeFileSync(outPath, JSON.stringify(catalog, null, 2), "utf8");
  console.log(
    `[Catalog Export] ✅ Wrote ${outPath} (${contents.length} contents, ${temples.length} temples, ${saints.length} saints, ${DAILY_SHLOKAS.length} shlokas)`
  );
}

main();
