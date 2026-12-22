# AiruMix サイト 引き継ぎメモ（2026-12-21時点）

別PCのClaude Codeにこのリポジトリでの作業を引き継ぐ用のメモ。
恒久的な開発・デプロイ手順は [README.md](./README.md) と [DEPLOY.md](./DEPLOY.md) に
すでにまとまっているので、そちらを先に読めば大半は分かる。このファイルは
「今の状態」と「このセッションでの作業内容」を補足するためのもの。

---

## 0. 最優先：未コミットの変更がある

このPC上では以下の4ファイルが **ビルド→`wrangler deploy`で本番(airumix.com)には
反映済みだが、gitには未コミット** の状態になっている。

```
M public/favicon.svg
M public/ogp.png
M src/components/Price.astro
M src/styles/global.css
```

**別PCで`git clone`しても、この4つの変更は入ってこない。** 新しい環境で作業を
始める前に、このPCで次のいずれかを行うこと。

- このPCで `git add -A && git commit` を行ってから、別PCで `git pull`
- または、この4ファイルを直接コピーして別PCの作業コピーに上書き

（`git commit`/`git push`はユーザー自身が手動で行う運用のため、Claude側からは
コミットしていない。）

### 各ファイルの変更内容

- **public/favicon.svg** — 背景が透過になっていたのを白背景に修正
  （`<rect width="480" height="480" fill="#fff"/>` を追加）
- **public/ogp.png** — OGP画像をユーザー提供の新しい画像に差し替え
  （ImageMagickで1200×630に中央トリミング）
- **src/components/Price.astro** — 「歌ってみた Mix」の値上げ後価格に変更
  （フルコーラス12,000→15,000〜20,000円、ワンコーラス7,000→7,000〜10,000円、
  Shorts 4,000→5,000円）
- **src/styles/global.css** — 印刷(`@media print`)時のヒーロー表示の修正
  （詳細は下記「保留中の課題」参照）

---

## 1. このセッションで行った作業（時系列まとめ）

### UI・UX機能追加（すべて実装・検証・デプロイ済み、コミット済み）

- ヒーロースライドショーの矢印キー操作（`src/scripts/hero.ts`）
- フッターの著作権年を自動計算に変更（`src/components/Footer.astro`）
- スクロールバーをサイト配色に合わせてスタイリング（`src/styles/global.css`）
- 依頼フォームの入力内容をlocalStorageに自動下書き保存（`src/scripts/form.ts`）
- ご希望納期フィールドに「今日以降」の制限を追加（`src/scripts/form.ts`）
- ホーム/作品一覧ページで横スワイプによるセクション・フィルタ切り替え
  （`src/scripts/section-swipe.ts` / `src/scripts/filter-swipe.ts`）。
  縦スクロールは一切妨げないよう軸ロック方式、長押し文字選択中は無効化。
- カスタムカーソルの"Play"文字を削除し拡大演出のみ残す（`src/components/Cursor.astro`）
- Worksカードのホバーズーム終了時の「ガクッ」とした見た目のズレを修正
  （`will-change: transform` 追加、`src/components/WorkCard.astro`）
- Mix・Masteringの料金オプションの先頭をVocal Editに並べ替え（`Price.astro`、コミット済み）

### 印刷（PDF出力）対応 — 長期間の調査の末、一旦保留

ユーザー要望は「HPに表示されてるまま印刷してくれたらいいだけ」（画面と完全に同じ
見た目で印刷されること）。ヒーロー部分（画像＋タイトルの重ね書き）が何度も
印刷でだけ崩れる問題に取り組んだ。

**判明した根本原因（2つ、どちらも修正済み）:**

1. `#stage`を`display:grid`＋`height:auto`（中身依存の不定な高さ）にしていたため、
   `.veil`（暗幕グラデーション）の`height:100%`が解決できずに実高さ0に潰れ、
   暗幕が完全に非表示になっていた。→ `align-self:stretch`に変更して解決。
2. 印刷時だけ`object-fit:contain`（トリミングなし）にしていたため、画面表示
   （`object-fit:cover`で16:9にトリミング）では見えない範囲の元画像が印刷にだけ
   写り込み、素材に描き込まれた別の文字とサイト側タイトルが重なって見える
   事故があった。→ `aspect-ratio:16/9`＋`object-fit:cover`に揃えて画面と同じ
   トリミングに修正。

**検証方法:** このPCのBrowser paneは「非表示タブの再描画が壊れる」という
ツール側の癖があり、スクリーンショットでの確認が非常に不安定だった。
最終的には、headless Chrome（`chrome.exe --headless=new --print-to-pdf`）で
実際に印刷PDFを生成し、pdf.js（CDN経由）で自前レンダリングして目視確認する
方法で初めて確実な検証ができた。この手法は再現性が高いので、印刷まわりを
また触るならまずこれで検証するとよい。

**現状:** 上記2つの修正を本番反映済みだが、ユーザーからは最終的に
「まだだめだね／一旦諦めた」との返答。印刷結果のどこが具体的にまだ
ユーザーの期待と違うのかは、このセッションでは特定しきれていない。
**再開する場合は、まず最新の印刷結果（PDFまたはスクリーンショット）を
ユーザーからもらい、画面表示と見比べるところから。**

### その他の反映済み変更

- Cloudflare Argo Smart Routingは「有効化不要」と判断（Workers Static Assets
  には効果が薄く、コスト増になるだけのため。コード変更なし）
- `/form/`のPageSpeed低下は、フォントのサブセットファイルが多いことによる
  simulateモードの測定誤差と判断（実コード起因ではない）
- ホームのLCP悪化報告も、YouTube CDN（サムネイル画像）側のレスポンスタイム
  変動が原因と判断（このセッションでの変更とは無関係）

---

## 2. 保留中・要フォローの課題

- **印刷CSSの残課題**（上記参照）。ユーザーは一旦保留扱い。
- **株式会社セガの再追加待ち**: `src/data/clients.ts`から一時的に外してある
  （2026-08-31時点）。ユーザーが「セガ側で投稿・告知された」と言ったら
  `"カバー株式会社"`と`"株式会社VOISING"`の間に`"株式会社セガ",`を戻す。
  本件はこのPC側のClaude Codeメモリ
  （`C:\Users\akamatsu_s\.claude\projects\...\memory\sega_client_pending.md`）
  にも記録されているが、**別PCには自動で引き継がれない**ため、ここに転記した。
- **歌ってみたMixの値上げ**: 2026-09-12予定だったものを2026-09-15に適用済み。
  完了事項なので対応不要（このPCのメモリにも同内容が残っているが、済み扱いでよい）。

---

## 3. 別PCでの開始手順（要点）

詳細は [README.md](./README.md) と [DEPLOY.md](./DEPLOY.md) 参照。ここでは
このPC固有の前提条件だけ補足する。

- **Node.js >= 22.12.0** が必要（`package.json`の`engines`指定）
- `npx wrangler login` はPC・ブラウザごとの認証なので、別PCでは
  **改めてログインが必要**（Cloudflareアカウントは同じものを使うこと）
- `/api/contact`用の Cloudflare シークレット `APPS_SCRIPT_URL` は
  **Cloudflareアカウント側に保存されている**ため、同じアカウントで
  ログインすれば別PCから何もせずデプロイできる（再設定不要）
- `.env`やAPIキー等、このPCにしかない設定ファイルは無し
  （`.dev.vars`はローカル検証用で任意、無くても本番デプロイには影響しない）

---

## 4. このメモ自体の扱い

このファイル（`HANDOFF.md`）はリポジトリ直下に置いただけで、**gitには追加していない**
（上記0節の4ファイルと同様、コミットはユーザー側で判断）。引き継ぎが完了したら
削除してよい。
