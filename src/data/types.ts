export type Role = "Mix / Mastering" | "Live" | "Rec / Mix / Mastering";

/** /works の絞り込みで使う3種。role 1件が複数の category に属することがある
 *  （Rec / Mix / Mastering は Mix にも Rec にも属する）。 */
export type RoleCategory = "Mix" | "Rec" | "Live";

export type Work = {
  title: string;
  artist: string;
  role: Role;
  /** トップのヒーロースライドショーに出す */
  hero?: boolean;
  /** watch?v= / youtu.be/ / /shorts/ いずれの形式でも可 */
  youtubeUrl?: string;
  /** youtubeUrl が入ったら削除する暫定サムネイル */
  tmpImage?: string;
};

export type CreditGroup = {
  group: string;
  members: string[];
};
