# AiruMix ポートフォリオサイト

Mix師 AiruMix のポートフォリオサイト。Astro による静的出力（SSR なし）で、
Cloudflare Workers の静的アセットとして配信する。

デプロイ手順は [DEPLOY.md](./DEPLOY.md) を参照。

## コマンド

```bash
npm run dev          # 開発サーバー（localhost:4321）
npm run build        # ./dist に本番ビルド
npm run preview      # ビルド成果物をローカルで配信して確認
npx astro check      # 型チェック（初回は先に wrangler types が必要）
npx wrangler types    # Worker の env 型を生成（wrangler.jsonc 変更後は再実行）
npx wrangler dev      # /api/contact も含めて Workers の挙動をローカル確認
```

## ページ構成

`src/pages/` のファイルがそのままルートになる。

| パス | ファイル | 内容 |
|---|---|---|
| `/` | `index.astro` | ヒーロー・担当作品（上位6件）・実績・料金・依頼導線 |
| `/works/` | `works.astro` | 担当作品の全件一覧（ロールでの絞り込み付き） |
| `/form/` | `form.astro` | ご依頼フォーム（送信先は Google スプレッドシート） |
| `/terms/` | `terms.astro` | 特定商取引法に基づく表記 |
| `/notes/` | `notes.astro` | ご依頼に関する留意事項 |
| `/404.html` | `404.astro` | 存在しないパス用（`wrangler.jsonc` の `not_found_handling` が参照） |

ヘッダーの Works / Credits / Price / ご依頼 はすべてトップページ内の
アンカー（`/#works` など）。全件一覧の `/works/` へは、担当作品セクションの
「担当作品をさらに見る」リンクからのみ行ける導線にしてある。

## データ

`src/data/` に作品・クレジット・取引先の情報を置く。

- **`works.ts`** — 作品の配列。`youtubeUrl` があれば YouTube 埋め込み、
  無ければ `tmpImage`（暫定画像）を使う。**両方無い／両方ある状態は
  ビルドを失敗させる**（`works.ts` 末尾のバリデーション）。`hero: true` を
  付けた作品がトップのスライドショーに出る。
- **`credits.ts`** — グループ名と所属者名の配列。
- **`clients.ts`** — 主要取引先名の配列。
- **`types.ts`** — 上記の型定義。`Role` はユニオン型なので、存在しない
  ロールを指定すると型チェックで弾かれる。

YouTube の URL が決まったら、対象の作品の `tmpImage` を消して
`youtubeUrl` を追加するだけでよい。

## スクリプトの分離

`src/lib/` はビルド時のみ実行され、クライアントには送られない。
`src/scripts/` はクライアントで動くコード。この境界を越えないこと。

- `lib/youtube.ts` — YouTube URL から動画IDとサムネイルURLを組み立てる。
  ここにある正規表現はビルド時にしか要らないので、クライアントの
  JS には出さない。
- `scripts/thumb-fallback.ts` — サムネイルの `maxresdefault.jpg` が
  存在しない場合に `hqdefault.jpg` へ差し替える。
- `scripts/hero.ts` — トップのスライドショー。時間管理は
  `requestAnimationFrame` 1本のみ（`setInterval` と CSS transition を
  併用しない）。
- `scripts/lightbox.ts` / `scripts/nav-indicator.ts` / `scripts/cursor.ts` /
  `scripts/reveal.ts` / `scripts/works-filter.ts` — それぞれ1つのUI機能に対応。

### YouTube 再生はファサード方式

クリックするまで `<iframe>` を生成しない。閉じたら `innerHTML` を
空にして破棄する（バックグラウンド再生させない）。ページに
`<Lightbox />` は1つだけ置く。カードは `data-video-id` などの属性を
持つだけで、モーダル自体は持たない。

## デザイントークン

`src/styles/global.css` の `:root` に集約している。

```css
--paper   /* 背景 #FFFFFF */
--ink     /* 本文・見出し #0D0D10 */
--ash     /* 補助テキスト #6F6F78 */
--rule    /* ヘアライン #E4E4E9 */
--quiet   /* セクション背景 #F6F5F3 */
--shu     /* アクセント（朱色）#C1272D。使う箇所は絞ること */

--sans    /* 英字・小ラベル: Zen Kaku Gothic New */
--mincho  /* 見出し・本文: Zen Old Mincho */

--header-h    /* ヘッダーの高さ。固定ヘッダー分の padding-top はここを参照する */
--scroll-pad  /* html { scroll-padding-top } と同じ値。
                 nav-indicator.ts のスクロール判定もここを参照する。
                 ズレるとアンカー移動直後だけ判定が1つ手前になる */
```

変数名は `--sans` / `--mincho` / `--shu` が正。`--jp` / `--lat` / `--accent`
のような別名は使わない（参照ミスでフォントが外れる）。

## 依頼フォーム

`/form/` はページとして自前で持っている。ブラウザは同一オリジンの
`/api/contact` に POST し、`src/worker/index.ts`（Cloudflare Worker）が
Google スプレッドシート（Apps Script の Web App）へサーバー間で中継する。
Apps Script の URL は Worker のシークレット `APPS_SCRIPT_URL` として設定する
（クライアントに見える設定ファイルには置かない）。セットアップ手順は
[`google-apps-script/README.md`](./google-apps-script/README.md)、
デプロイ前の必須確認は [DEPLOY.md](./DEPLOY.md) を参照。
