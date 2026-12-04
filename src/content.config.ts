import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const groupName = z.enum([
    "渡米前",
    "到着後すぐ（最初の1か月）",
    "医療",
    "車・運転",
    "住まい・家のメンテナンス",
    "子ども・学校",
    "買い物・日常生活",
    "冬の生活・悪天候",
    "役所・税金",
]);

const topics = defineCollection({
  loader: glob({ base: "./src/content/topics", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    group: groupName,
    order: z.number().int(),
    youtubeId: z.string().optional(),
    youtubeUploadDate: z.string().optional(),
    updated: z.coerce.date(),
    draft: z.boolean().default(false),
  }),
});

// お店・スポット（places）: one store / restaurant / outing per page. Facts only.
// draft: true entries are shown only in `npm run dev`, never in the production build.
const places = defineCollection({
  loader: glob({ base: "./src/content/places", pattern: "**/*.md" }),
  schema: z.object({
    name: z.string(),
    nameJa: z.string().default(""),
    category: z.string().default(""),
    city: z.string().default(""),
    address: z.string().default(""),
    hours: z.string().default(""),
    parking: z.string().default(""),
    payment: z.string().default(""),
    website: z.string().default(""),
    youtubeId: z.string().optional(),
    youtubeUploadDate: z.string().optional(),
    order: z.number().int(),
    updated: z.coerce.date(),
    draft: z.boolean().default(true),
  }),
});

// ブログ（blog）: Teppei's own experience, backed by research and fact-checking.
// First-person voice is fine here (unlike topics/places, which are neutral facts).
// draft: true posts are shown only in `npm run dev` / PREVIEW_DRAFTS builds.
const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    pubDate: z.coerce.date(),
    updated: z.coerce.date().optional(),
    // Long-form YouTube version of the post (never a Short). Upload date from the watch page's uploadDate.
    youtubeId: z.string().optional(),
    youtubeUploadDate: z.string().optional(),
    // 子育てシリーズ（/kosodate/）: series: kosodate と seriesEpisode: 1〜7 を付けた記事が、
    // /kosodate/ の一覧とシリーズ枠に自動で入る（src/lib/kosodate.ts）。
    series: z.enum(["kosodate"]).optional(),
    seriesEpisode: z.number().int().min(1).max(7).optional(),
    // 一覧やシェア用のサムネイル（public 配下のパス、例: /images/blog/<slug>/thumbnail.jpg）。
    thumbnail: z.string().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { topics, places, blog };
