import { getCollection } from "astro:content";
import { blogPath } from "./blog";
import { SHOW_DRAFTS } from "./drafts";
import type { PlaceEntry } from "./places";
import { topicPath } from "./groups";

// お店・スポット（places）の各ページに出す「関連ガイド・記事」。
// 参照は "topics/<id>" か "blog/<id>"（src/content のファイル名）。
// 個別に指定したいときは PLACE_LINKS（place の id）、それ以外は category ごとの CATEGORY_LINKS。
// 公開済みのページだけが表示され、id が存在しないとビルドが失敗する。

type Ref = `topics/${string}` | `blog/${string}`;

const CATEGORY_LINKS: Record<string, Ref[]> = {
  "スーパー・日系": ["topics/japanese-grocery-stores", "topics/grocery-shopping", "topics/us-units-and-measurements"],
  "スーパー・韓国系": ["topics/grocery-shopping", "topics/us-units-and-measurements", "topics/sales-tax"],
  "スーパー": ["topics/grocery-shopping", "topics/sales-tax", "topics/us-units-and-measurements"],
  "会員制倉庫店": ["topics/grocery-shopping", "topics/sales-tax", "topics/us-units-and-measurements"],
  "ディスカウントストア": ["topics/grocery-shopping", "topics/sales-tax", "blog/black-friday"],
  "レストラン": ["topics/tipping", "topics/sales-tax"],
  "ベーカリー": ["topics/tipping", "topics/sales-tax"],
  "カフェ": ["topics/tipping", "topics/sales-tax"],
  "アウトレット": ["topics/sales-tax", "blog/black-friday"],
  "ショッピングモール": ["topics/sales-tax", "blog/black-friday", "blog/thanksgiving"],
  "家電・PC": ["topics/what-to-bring", "topics/sales-tax", "blog/black-friday"],
  "スポーツ用品": ["topics/sales-tax", "blog/black-friday"],
  "ホームセンター": ["topics/furnace-filters", "topics/village-permits", "topics/sales-tax"],
  "家具・インテリア": ["topics/sales-tax", "blog/garage-sales-and-facebook-marketplace"],
  "映画館": ["topics/sales-tax", "blog/kids-birthday-parties"],
  "エンターテインメント": ["topics/tipping", "topics/sales-tax", "blog/kids-birthday-parties"],
  "観光・展望台": ["topics/sales-tax", "topics/tipping"],
};

const PLACE_LINKS: Record<string, Ref[]> = {
  "goebberts-farm": ["blog/thanksgiving", "blog/kids-birthday-parties", "topics/sales-tax"],
  "villaolivia": ["blog/kids-birthday-parties", "topics/sales-tax"],
  "wilmot-mountain-snow-tubing": ["topics/winter-driving", "blog/life-in-extreme-cold"],
};

export interface PlaceLink {
  href: string;
  title: string;
  description: string;
}

export async function getPlaceLinks(place: PlaceEntry): Promise<PlaceLink[]> {
  const refs = PLACE_LINKS[place.id] ?? CATEGORY_LINKS[place.data.category] ?? [];
  const [topics, blog] = await Promise.all([getCollection("topics"), getCollection("blog")]);
  const out: PlaceLink[] = [];
  for (const ref of refs) {
    const [kind, id] = ref.split("/") as ["topics" | "blog", string];
    const entry = (kind === "topics" ? topics : blog).find((e) => e.id === id);
    if (!entry) throw new Error(`placeLinks: ${ref} がありません（place: ${place.id}）`);
    if (!SHOW_DRAFTS && entry.data.draft === true) continue;
    out.push({
      href: kind === "topics" ? topicPath(id) : blogPath(id),
      title: entry.data.title,
      description: entry.data.description,
    });
  }
  return out;
}
