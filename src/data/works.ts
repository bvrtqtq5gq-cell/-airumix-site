import type { Work } from "./types";

/**
 * トップのスライドショーに出す作品は下の HERO_TITLES で指定する。
 * 順序はここでの並び順（トップの担当作品は Works.astro の TOP_TITLES で指定）。再生数は自動更新されない。
 *
 * foriio（https://www.foriio.com/airumix）に掲載されている全作品を反映。
 * タイトルは YouTube 側の装飾（【】や #タグ、括弧書きの英題）を外し、
 * 曲名・イベント名だけを残している。演者・担当ユニットは artist 側へ。
 */
export const works: Work[] = [
  // hololive Dreams を先頭に固定し、以降は YouTube の再生数が多い順（2026-12-22 時点。あやかき 2周年ライブは手動で上に移動）。
  {
    title: "hololive Dreams",
    artist: "白銀ノエル / 桃鈴ねね・小鳥遊キアラ / アーニャ・メルフィッサ / クレイジー・オリー",
    role: "Mix / Mastering",
    tmpImage: "/works/hololive-dreams.webp",
    copyright: "© COVER / © QualiArts, Inc.",
    tracks: [
      { title: "寝起きヤシの木", artist: "白銀ノエル" },
      { title: "オレンジ", artist: "桃鈴ねね・小鳥遊キアラ" },
      { title: "マーシャルマキシマイザー", artist: "アーニャ・メルフィッサ" },
      { title: "狂乱 Hey Kids!!", artist: "クレイジー・オリー" },
    ],
  },
  {
    title: "あやかき 2周年ライブ",
    artist: "いずれ菖蒲か杜若（にじさんじ）",
    role: "Live",
    youtubeUrl: "https://www.youtube.com/watch?v=XHRNhCETm78",
  },
  {
    title: "ディスコティックナイト",
    artist: "NEKOZUME feat. 雨衣 and 重音テト",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=CrfRliqxuYc",
  },
  {
    title: "ねぇねぇ、君はどっちにするの？",
    artist: "いれいす",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=mOqPatWP3gY",
  },
  {
    title: "水無世燐央 ラストライブ",
    artist: "水無世燐央（ホロスターズ）",
    role: "Live",
    youtubeUrl: "https://www.youtube.com/watch?v=J7I2a7XG8Kw",
  },
  {
    title: "綺沙良3Dお披露目配信",
    artist: "綺沙良（にじさんじ）",
    role: "Live",
    youtubeUrl: "https://www.youtube.com/watch?v=BQY_LRTObfM",
  },
  {
    title: "イエスオアノー",
    artist: "NEKOZUME feat. 雨衣 and 重音テト",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=IJoMYSNsgEo",
  },
  {
    title: "フェイクダンス",
    artist: "NEKOZUME feat. 雨衣 and 重音テト",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=2HRW4aNgx6U",
  },
  {
    title: "虎視眈々",
    artist: "いるま × すち（シクフォニ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=alYPyLkyyrs",
  },
  {
    title: "セレナーデ",
    artist: "LAN（シクフォニ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=jeJMMWZGCqM",
  },
  {
    title: "サムライハート",
    artist: "暇72 × 雨乃こさめ × すち（シクフォニ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=MsZo9D3Vo_g",
  },
  {
    title: "ブレインロット",
    artist: "すち（シクフォニ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=soALWnRH-yY",
  },
  {
    title: "どしたん話聞こか？",
    artist: "ないこ × S!N",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=jqqNdAdZI3M",
  },
  {
    title: "Ue Ni Dive",
    artist: "初兎 × ill.bell",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=QjrK4uFfss4",
  },
  {
    title: "空奏列車",
    artist: "LAN（シクフォニ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=34BOdJ7E-iw",
  },
  {
    title: "デビットビット",
    artist: "いるま（シクフォニ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=zeJpALToH3A",
  },
  {
    title: "満ちてゆく",
    artist: "すち（シクフォニ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=kpnZ_nLQpys",
  },
  {
    title: "High Tide",
    artist: "江戸レナ",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=OTfPeNz0kh8",
  },
  {
    title: "ヘルプミー",
    artist: "NEKOZUME feat. 雨衣 and 重音テト",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=9GVjAowZR9A",
  },
  {
    title: "ただ君に晴れ",
    artist: "朱名（無原唱レコード）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=fsf7nZbeftE",
  },
  {
    title: "Tot Musica",
    artist: "こったろ（すたぽら）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=p4DwXipANrg",
  },
  {
    title: "悪魔の踊り方",
    artist: "うるみや（クロノヴァ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=DAM0I9qtaQg",
  },
  {
    title: "マシュマロ",
    artist: "うるみや（クロノヴァ）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=5ezkel4u8AM",
  },
  {
    title: "KING",
    artist: "紅千歌（はいはぴ!!）",
    role: "Rec / Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=TcRwRAav1V4",
  },
  {
    title: "Fighting My Way",
    artist: "百地波瑠（ゆにふぃ！）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=RvMPT90H_LE",
  },
  {
    title: "Fairy Tale",
    artist: "柊 優花 × 柘榴",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=scKyCZkAe-c",
  },
  {
    title: "爆裂愛してる",
    artist: "みなと × あがわ × 雫 × ここあ × 愛音虎",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=hj1gA7vKbag",
  },
  {
    title: "星に名前を",
    artist: "優莉 Prod.HOMING ECHO",
    role: "Rec / Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=_RH5KhpT8uM",
  },
  {
    title: "一二三",
    artist: "伊達つかさ（ゆにふぃ！）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=gPf6dOmG6eI",
  },
  {
    title: "Finale",
    artist: "みなと × あがわ × 雫 × ゆなせ × topu. × ここあ × 愛音虎 × がおまる。",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=qOGN9wo4jA4",
  },
  {
    title: "如月アテンション",
    artist: "伊達つかさ（ゆにふぃ！）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=yz0RiqGHun0",
  },
  {
    title: "フォニイ",
    artist: "おちびちゃん",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=vzunvpX5ihs",
  },
  {
    title: "Connecting",
    artist: "ざっつくーる",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=Q0zW63vNqTo",
  },
  {
    title: "ゲヘナ",
    artist: "おちびちゃん",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=SRMpTRbkt4U",
  },
  {
    title: "蜜月アン・ドゥ・トロワ",
    artist: "おちびちゃん",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=_7IjGF3Dc_M",
  },
  {
    title: "藍の雫",
    artist: "Yus",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=emVaqf7f6pA",
  },
  {
    title: "夏が朝けるまで",
    artist: "おちびちゃん",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=cGKtsWEbx9k",
  },
  {
    title: "エンヴィキャットウォーク",
    artist: "宵月リト",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=EiDw9VBwVxA",
  },
  {
    title: "ラプンツェル",
    artist: "おちびちゃん",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=_3ZygenxceQ",
  },
  {
    title: "乙女解剖",
    artist: "おちびちゃん",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=2FWngR2WmuU",
  },
  {
    title: "ガ",
    artist: "おちびちゃん",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=4emxAd-UhNo",
  },
  {
    title: "愛して愛して愛して",
    artist: "おちびちゃん",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=AILVPwz1ZBY",
  },
  {
    title: "プロポーズ",
    artist: "ゆまろ",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=-P6fPcTDh9k",
  },
  {
    title: "少女レイ",
    artist: "彼誰（Re:LIGHT）",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=T1o9SSeiTgU",
  },
  {
    title: "アリバイ",
    artist: "yukino",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=8wEuuA-I7OA",
  },
  {
    title: "闇夜",
    artist: "Desk",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=PGQTrnqNNWk",
  },
  {
    title: "Ash again",
    artist: "透唄あずさ",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=yCL0hqx4hDk",
  },
  {
    title: "夜明けと蛍",
    artist: "駄眼鏡Hi-Yu",
    role: "Mix / Mastering",
    youtubeUrl: "https://www.youtube.com/watch?v=ZB1kjMY362E",
  },
];

/** トップのスライドショーに出す作品。この順で表示する（一覧の並びとは独立） */
const HERO_TITLES = [
  "あやかき 2周年ライブ",
  "hololive Dreams",
  "ディスコティックナイト",
  "水無世燐央 ラストライブ",
  "サムライハート",
  "ただ君に晴れ",
];
export const heroWorks: Work[] = HERO_TITLES.map((title) => {
  const work = works.find((w) => w.title === title);
  if (!work) throw new Error(`src/data/works.ts: HERO_TITLES の "${title}" が works にありません。`);
  return work;
});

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
  problems.push("HERO_TITLES が空です。トップのスライドショーが空になります。");
}

if (problems.length > 0) {
  throw new Error(`src/data/works.ts の内容に問題があります:\n  - ${problems.join("\n  - ")}`);
}
