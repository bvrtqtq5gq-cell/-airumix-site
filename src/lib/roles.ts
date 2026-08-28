import type { Role, RoleCategory } from "../data/types";

/**
 * ビルド時専用。role の表示文言（カードやヒーローに出す "Mix / Mastering"
 * などの説明的な文字列）から、/works の絞り込み用カテゴリへ変換する。
 *
 * Rec / Mix / Mastering は Mix にも Rec にも属する。両方を担当した作品を
 * どちらの絞り込みからも見つけられるようにするため。
 */
const CATEGORIES_BY_ROLE: Record<Role, RoleCategory[]> = {
  "Mix / Mastering": ["Mix"],
  Live: ["Live"],
  "Rec / Mix / Mastering": ["Rec", "Mix"],
};

export function roleCategories(role: Role): RoleCategory[] {
  return CATEGORIES_BY_ROLE[role];
}

/** 絞り込みボタンに出す固定の3種。この順で表示する。 */
export const ROLE_CATEGORIES: RoleCategory[] = ["Mix", "Rec", "Live"];
