import type { Work } from "./types";

/**
 * hero: true を付けた作品がトップのスライドショーに出る。
 * 順序はここでの並び順（先頭6件が Works.astro の担当作品グリッドにも出る）。
 *
 * foriio（https://www.foriio.com/airumix）に掲載されている全作品を反映。
 * タイトルは YouTube 側の装飾（【】や #タグ、括弧書きの英題）を外し、
 * 曲名・イベント名だけを残している。演者・担当ユニットは artist 側へ。
 */
export const works: Work[] = [
  // ---- トップのヒーロースライドショー（6件、この順） ----
  {
    title: "あやかき 2周年ライブ",
    artist: "いずれ菖蒲か杜若（にじさんじ）",
    role: "Live",
    hero: true,
    youtubeUrl: "https://www.youtube.com/watch?v=XHRNhCETm78",
  },
  {
    title: "ディスコティックナイト",
    artist: "NEKOZUME feat. 雨衣 and 重音テト",
    role: "Mix / Mastering",
    hero: true,
    youtubeUrl: "https://www.youtube.com/watch?v=CrfRliqxuYc",
  },
  {
    title: "セレナーデ",
    artist: "LAN（シクフォニ）",
    role: "Mix / Mastering",
    hero: true,
    youtubeUrl: "https://www.youtube.com/watch?v=jeJMMWZGCqM",
  },
  {
    title: "水無世燐央 ラストライブ",
    artist: "水無世燐央（ホロスターズ）",
    role: "Live",
    hero: true,
    youtubeUrl: "https://www.youtube.com/watch?v=J7I2a7XG8Kw",
  },
  {
    title: "Tot Musica",
    artist: "こったろ（すたぽら）",
    role: "Mix / Mastering",
    hero: true,
    youtubeUrl: "https://www.youtube.com/watch?v=p4DwXipANrg",
  },
  {
    title: "悪魔の踊り方",
    artist: "うるみや（クロノヴァ）",
    role: "Mix / Mastering",
    hero: true,
    youtubeUrl: "https://www.youtube.com/watch?v=DAM0I9qtaQg",
  },

  // ---- 既存作品（foriio に無し／hero 以外） ----
  {
    title: "Ash again",
    artist: "透唄あずさ",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=yCL0hqx4hDk",
  },
  {
    title: "乙女解剖",
    artist: "おちびちゃん",
    role: "Mix / Mastering",
    tmpImage:
      "https://airumix.com/wp-content/uploads/2025/10/1d206a942c41ae20c1efeecc1f39254c.png",
  },
  {
    title: "星に名前を",
    artist: "優莉 Prod.HOMING ECHO",
    role: "Rec / Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=_RH5KhpT8uM",
  },

  // ---- foriio から追加（掲載順） ----
  {
    title: "綺沙良3Dお披露目配信",
    artist: "綺沙良（にじさんじ）",
    role: "Live",
    youtubeUrl: "https://www.youtube.com/watch?v=BQY_LRTObfM",
  },
  {
    title: "如月アテンション",
    artist: "伊達つかさ（ゆにふぃ！）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=yz0RiqGHun0",
  },
  {
    title: "どしたん話聞こか？",
    artist: "ないこ × S!N",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=jqqNdAdZI3M",
  },
  {
    title: "虎視眈々",
    artist: "いるま × すち（シクフォニ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=alYPyLkyyrs",
  },
  {
    title: "フェイクダンス",
    artist: "NEKOZUME feat. 雨衣 and 重音テト",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=2HRW4aNgx6U",
  },
  {
    title: "ブレインロット",
    artist: "すち（シクフォニ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=soALWnRH-yY",
  },
  {
    title: "一二三",
    artist: "伊達つかさ（ゆにふぃ！）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=gPf6dOmG6eI",
  },
  {
    title: "マシュマロ",
    artist: "うるみや（クロノヴァ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=5ezkel4u8AM",
  },
  {
    title: "Ue Ni Dive",
    artist: "初兎 × ill.bell",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=QjrK4uFfss4",
  },
  {
    title: "Fairy Tale",
    artist: "柊 優花 × 柘榴",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=scKyCZkAe-c",
  },
  {
    title: "ねぇねぇ、君はどっちにするの？",
    artist: "いれいす",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=mOqPatWP3gY",
  },
  {
    title: "夏が朝けるまで",
    artist: "おちびちゃん",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=cGKtsWEbx9k",
  },
  {
    title: "ただ君に晴れ",
    artist: "朱名（無原唱レコード）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=fsf7nZbeftE",
  },
  {
    title: "High Tide",
    artist: "江戸レナ",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=OTfPeNz0kh8",
  },
];

/** トップのスライドショーに出す作品。順序は works の並び順 */
export const heroWorks: Work[] = works.filter((w) => w.hero);

/* ------------------------------------------------------------------
   ビルド時バリデーション
   URL 差し替えの取りこぼしと、スライドショーが空になる事故を検出する。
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

if (heroWorks.length === 0) {
  problems.push("hero: true の作品が 1 件もありません。トップのスライドショーが空になります。");
}

if (problems.length > 0) {
  throw new Error(`src/data/works.ts の内容に問題があります:\n  - ${problems.join("\n  - ")}`);
}
