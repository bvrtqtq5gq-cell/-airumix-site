export type Role = "Mix / Mastering" | "Live" | "Rec / Mix / Mastering";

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
