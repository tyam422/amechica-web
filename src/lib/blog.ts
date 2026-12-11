import type { CollectionEntry } from "astro:content";
import { SHOW_DRAFTS } from "./drafts";

export type BlogEntry = CollectionEntry<"blog">;

export const BLOG_TITLE = "amechica ブログ";
export const BLOG_DESCRIPTION =
  "シカゴ郊外で暮らす管理人の体験談です。調べて確かめた情報と、渡米ガイドの記事へのリンクを添えています。";
export const BLOG_RSS_PATH = "/blog/rss.xml";
export const BLOG_ATOM_PATH = "/blog/atom.xml";

export function isBlogPublished(post: BlogEntry, prod = !SHOW_DRAFTS) {
  return prod ? post.data.draft !== true : true;
}

export function blogPath(id: string) {
  return `/blog/${id}/`;
}

/** Newest first by publish date. */
export function sortBlogPosts(posts: BlogEntry[]) {
  return [...posts].sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/**
 * 「あわせて読みたい」用。現在の記事と draft を除き、
 * 同じシリーズの記事（近い回から）を先に、足りない分は新しい記事で埋める。
 */
export function getRelatedPosts(current: BlogEntry, all: BlogEntry[], limit = 4) {
  const others = sortBlogPosts(all.filter((p) => p.id !== current.id && isBlogPublished(p)));
  const series = current.data.series;
  const episode = current.data.seriesEpisode ?? 0;
  const sameSeries = series
    ? others
        .filter((p) => p.data.series === series)
        .sort(
          (a, b) =>
            Math.abs((a.data.seriesEpisode ?? 0) - episode) - Math.abs((b.data.seriesEpisode ?? 0) - episode) ||
            (a.data.seriesEpisode ?? 0) - (b.data.seriesEpisode ?? 0),
        )
    : [];
  const picked = sameSeries.slice(0, limit);
  // シリーズ外の記事は、シリーズ外の新しい記事を先に（子育ての各回ばかりにならないように）。
  const fill = series ? others : [...others.filter((p) => !p.data.series), ...others.filter((p) => p.data.series)];
  for (const p of fill) {
    if (picked.length >= limit) break;
    if (!picked.includes(p)) picked.push(p);
  }
  return picked;
}

/** Last change date: `updated` if set, otherwise the publish date. */
export function lastModified(post: BlogEntry) {
  return post.data.updated ?? post.data.pubDate;
}
