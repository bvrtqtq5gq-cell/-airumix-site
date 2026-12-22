export type Role = "Mix / Mastering" | "Live" | "Rec / Mix / Mastering";

/** /works の絞り込みで使う3種。role 1件が複数の category に属することがある
 *  （Rec / Mix / Mastering は Mix にも Rec にも属する）。 */
export type RoleCategory = "Mix" | "Rec" | "Live";

export type Work = {
  title: string;
  artist: string;
  role: Role;
  /** watch?v= / youtu.be/ / /shorts/ いずれの形式でも可 */
  youtubeUrl?: string;
  /** youtubeUrl が入ったら削除する暫定サムネイル */
  tmpImage?: string;
  /** 動画の代わりに、クリックで担当曲の一覧を出す（tmpImage と併用） */
  tracks?: { title: string; artist: string }[];
  /** 担当曲の一覧を開いたときに出す権利表記 */
  copyright?: string;
};

export type CreditGroup = {
  group: string;
  members: string[];
};
