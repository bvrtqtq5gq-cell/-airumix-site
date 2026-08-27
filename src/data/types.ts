export type Role = "Mix / Mastering" | "Live Mix" | "Recording";

export type Work = {
  title: string;
  artist: string;
  role: Role;
  /** watch?v= / youtu.be/ / /shorts/ いずれの形式でも可 */
  youtubeUrl?: string;
  /** youtubeUrl が入ったら削除する暫定サムネイル */
  tmpImage?: string;
  /** ヒーローの eyebrow に出す公開時期（例: "2026.08"） */
  releasedAt?: string;
};

export type CreditGroup = {
  group: string;
  members: string[];
};
