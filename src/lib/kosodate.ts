import { getCollection } from "astro:content";
import { blogPath, isBlogPublished, type BlogEntry } from "./blog";

// 子育て（/kosodate/）: シリーズ「アメリカで子どもを育てる」の案内ページ。
// 記事そのものは /blog/ 配下の通常のブログ記事。frontmatter に
//   series: kosodate
//   seriesEpisode: N（1〜7）
// を付けると、このページの一覧とシリーズ枠に自動で入る（draft: true の間は「近日公開」のまま）。

export const KOSODATE_PATH = "/kosodate/";
export const KOSODATE_NAME = "子育て";
export const KOSODATE_SERIES_TITLE = "アメリカで子どもを育てる";
export const KOSODATE_DESCRIPTION =
  "僕たちが息子を、妊娠中から高校まで、シカゴ郊外で育ててきた経験をもとにした、アメリカの子育てガイドです。妊娠・出産から大学まで、全7回のシリーズを順番にたどれます。";

// YouTube の再生リストができたら、ここに URL を入れる（空なら「再生リスト」の枠は出ない）。
// 例: "https://www.youtube.com/playlist?list=PLxxxxxxxxxxxx"
export const KOSODATE_PLAYLIST_URL = "https://www.youtube.com/playlist?list=PLEisA1dfRLcg";

export interface KosodateEpisode {
  n: number;
  /** 一覧用の短い題。記事のタイトルとは別。 */
  title: string;
  summary: string;
  age: string;
}

export const KOSODATE_EPISODES: KosodateEpisode[] = [
  {
    n: 1,
    title: "妊娠がわかってから出産まで",
    summary: "産科医と保険のネットワーク、健診、費用、仕事の休み、日本との違い、出産前に用意するもの。",
    age: "妊娠中〜出産",
  },
  {
    n: 2,
    title: "生まれてすぐの数か月（手続きと健診）",
    summary: "出生証明書、ソーシャルセキュリティ番号、パスポート、日本への出生届と国籍留保、保険の追加、健診と予防接種。",
    age: "0〜3か月ごろ",
  },
  {
    n: 3,
    title: "赤ちゃんから就学前まで（保育と早期教育）",
    summary: "保育の選択肢と費用、早期介入（Early Intervention）、プリスクールと幼稚園、チャイルドシート、補習校。",
    age: "0〜5歳",
  },
  {
    n: 4,
    title: "小学校",
    summary: "学年と1年の流れ、通学、英語学習者の支援と二言語クラス、特別支援、成績とテスト、昼食、放課後、途中で入るときの書類。",
    age: "5〜11歳",
  },
  {
    n: 5,
    title: "中学校",
    summary: "6年生から7年生への準備、1日の流れ、教科と選択科目、算数の進み方、成績と宿題、スマホといじめ、高校への準備、日本の高校とのつながり。",
    age: "11〜14歳",
  },
  {
    n: 6,
    title: "高校",
    summary: "9年生の始まりと毎年の登録、1日の流れ、卒業に必要な単位、授業のレベル、成績と GPA、英語学習者の支援、州のテスト、運転免許とアルバイト、カウンセラー、日本の学校とのつながり。",
    age: "14〜18歳",
  },
  {
    n: 7,
    title: "大学",
    summary: "大学の種類と編入、ハーパー・プロミス、費用と出願の日程、試験の扱い、FAFSA と奨学金と529プラン、州の住民の資格と在留資格、AP とシールの単位、見学と寮、予防接種、日本の大学、シリーズのまとめ。",
    age: "18歳〜",
  },
];

export interface KosodateRow extends KosodateEpisode {
  /** 公開済みの記事（なければ「近日公開」） */
  post?: BlogEntry;
  href?: string;
  thumbnail?: string;
}

/** series: kosodate の記事（公開されているもの）を、第N回の順に。 */
export function kosodatePosts(posts: BlogEntry[]) {
  return posts
    .filter((p) => p.data.series === "kosodate" && p.data.seriesEpisode !== undefined && isBlogPublished(p))
    .sort((a, b) => (a.data.seriesEpisode ?? 0) - (b.data.seriesEpisode ?? 0));
}

export async function getKosodateRows(): Promise<KosodateRow[]> {
  const posts = kosodatePosts(await getCollection("blog"));
  return KOSODATE_EPISODES.map((ep) => {
    const post = posts.find((p) => p.data.seriesEpisode === ep.n);
    return post
      ? { ...ep, post, href: blogPath(post.id), thumbnail: post.data.thumbnail }
      : { ...ep };
  });
}

export function episodeLabel(n: number) {
  return `第${n}回`;
}
