/**
 * ビルド時専用。ここからクライアントへ送られるコードは無い。
 * サムネイル URL は Astro が静的に HTML へ焼き込む。
 */

const ID_PATTERN = /(?:youtu\.be\/|v=|\/shorts\/|\/embed\/)([A-Za-z0-9_-]{11})/;

/** watch?v= / youtu.be/ / /shorts/ / /embed/ すべてから動画 ID を取り出す */
export function ytid(url?: string): string {
  if (!url) return "";
  return url.match(ID_PATTERN)?.[1] ?? "";
}

export const maxres = (id: string) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
export const hqres = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

/**
 * ヒーロー用のレスポンシブ画像設定。.wrap の max-width(1440px) から
 * gutter(左右) を引いた実寸に合わせている。900px 以下はビューポート幅
 * いっぱい、それ以上は頭打ちの実寸（約1272px）を使う。
 */
export const HERO_SIZES = "(max-width: 900px) 100vw, 1272px";
export const heroSrcset = (id: string) => `${hqres(id)} 480w, ${maxres(id)} 1280w`;
