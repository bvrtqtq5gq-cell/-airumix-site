import type { Work } from "./types";

export const works: Work[] = [
  {
    title: "ディスコティックナイト",
    artist: "NEKOZUME feat. 雨衣 and 重音テト",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=CrfRliqxuYc",
    releasedAt: "2026.08",
  },
  {
    title: "あやかき 2周年ライブ",
    artist: "あやかき",
    role: "Live Mix",
    tmpImage: "https://airumix.com/wp-content/uploads/2026/08/maxresdefault-1.jpg",
  },
  {
    title: "虎視眈々",
    artist: "いるま × すち（シクフォニ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=alYPyLkyyrs",
  },
  {
    title: "水無世燐央 ラストライブ",
    artist: "ホロスターズ",
    role: "Live Mix",
    tmpImage: "https://airumix.com/wp-content/uploads/2026/08/maxresdefault-3.jpg",
  },
  {
    title: "AshAgain",
    artist: "—",
    role: "Mix / Mastering",
    tmpImage: "https://airumix.com/wp-content/uploads/2025/08/AshAgain.jpg",
  },
  {
    title: "TotMusic",
    artist: "こったろ",
    role: "Mix / Mastering",
    tmpImage: "https://airumix.com/wp-content/uploads/2025/09/maxresdefault.jpg",
  },
  {
    title: "乙女解剖",
    artist: "—",
    role: "Mix / Mastering",
    tmpImage:
      "https://airumix.com/wp-content/uploads/2025/10/1d206a942c41ae20c1efeecc1f39254c.png",
  },
  {
    title: "星に名前を",
    artist: "—",
    role: "Mix / Mastering",
    tmpImage:
      "https://airumix.com/wp-content/uploads/2025/08/0defb295c845eff33b68cbcb960d087a.jpg",
  },
  {
    title: "悪魔の踊り方",
    artist: "うるみや（クロノヴァ）",
    role: "Mix / Mastering",
    tmpImage:
      "https://airumix.com/wp-content/uploads/2025/10/66b742fe00b26a99726f0d559ec3ea8c.png",
  },
];

/* ------------------------------------------------------------------
   ビルド時バリデーション
   URL 差し替えの取りこぼしを検出するため、意図的にビルドを落とす。
   ------------------------------------------------------------------ */
const problems: string[] = [];

works.forEach((w, i) => {
  const at = `works[${i}] "${w.title}"`;
  if (!w.youtubeUrl && !w.tmpImage) {
    problems.push(`${at}: youtubeUrl か tmpImage のどちらかが必要です。`);
  }
  if (w.youtubeUrl && w.tmpImage) {
    problems.push(
      `${at}: youtubeUrl が入っているので tmpImage を削除してください（暫定画像が残っています）。`,
    );
  }
});

if (problems.length > 0) {
  throw new Error(`src/data/works.ts の内容に問題があります:\n  - ${problems.join("\n  - ")}`);
}
