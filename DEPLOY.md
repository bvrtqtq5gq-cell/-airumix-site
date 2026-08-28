# デプロイ手順（Cloudflare Workers / Static Assets）

Astro の静的出力（`dist`）を Workers の静的アセットとして配信します。
ページ自体に SSR は使いません。ただし依頼フォームの送信（`/api/contact`）
だけは、Google Apps Script への中継のために小さな Worker スクリプト
（`main`）が動きます。それ以外のパスは Worker を経由せず、静的アセットが
直接返ります（`assets.run_worker_first` で `/api/*` だけ Worker に絞っている）。

Pages ではなく Workers を使っています。管理画面に Pages の作成画面が出ない場合でも、
Workers Static Assets なら CLI から完結します。

---

## 0. その前に：LAN 経由でスマホから見る

Cloudflare を待たずに実機確認できます。PC とスマホが同じ Wi-Fi にいることが前提です。

```bash
npm run build && npm run preview -- --host
```

`Network:` の下に URL が並びますが、**この PC は仮想アダプタが多く 250 行以上出ます。**
使うのは Wi-Fi アダプタのアドレスだけなので、先にこれで確認してください。

```powershell
Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -eq 'Wi-Fi' } | Select-Object IPAddress
```

出てきたアドレスに `:4321` を付けた URL（例 `http://192.168.45.34:4321/`）を
スマホのブラウザで開きます。止めるときは `npx astro preview stop`。

Windows のファイアウォールで Node の受信を許可するか聞かれたら、
「プライベートネットワーク」のみ許可してください。

### 本番と同じ配信で確認する

`astro preview` は Astro のサーバーです。**Workers の挙動（404 の返し方や
`_headers`）まで含めて確認したい場合**はこちらを使います。

```bash
npm run build && npx wrangler dev
```

`http://127.0.0.1:8787` で立ち上がります（`--port` で変更可）。

---

## 1a. ログインせずにすぐ公開する（一時プレビュー）

Cloudflare アカウントの認証を通さずに、その場で公開URLを得られます。

```bash
npm run build && npx wrangler deploy --temporary
```

一時プレビュー用のアカウントに載るため、**発行される URL は恒久ではありません。**
見せる・確かめるための用途に限り、独自ドメインも繋げません。
本番として使うなら下の 1b → 2 に進んでください。

## 1b. Cloudflare にログインする

初回だけ必要です。ブラウザが開いて Cloudflare の承認画面が出ます。

```bash
npx wrangler login
```

済んでいるかは以下で確認できます。

```bash
npx wrangler whoami
```

## 2. デプロイする

```bash
npm run build && npx wrangler deploy
```

初回デプロイで `airumix-site` という Worker が作られ、
`https://airumix-site.<アカウントのサブドメイン>.workers.dev` が発行されます。

**設定を変えずに中身だけ確認したい場合**は、実際に上げずに検証できます。

```bash
npx wrangler deploy --dry-run
```

## 3. 発行された URL で確認

**スマホで開いて確認してください。** 見るべき箇所：

- ヒーローのスライドが自動で送られ、下のバーをタップするとその作品へ移る
- スライドをタップすると YouTube がその場で再生される（別ページに飛ばない）
- カーソル追従がタッチデバイスでは無効になっている（ネイティブのまま）
- `/works` の絞り込みが動く
- 明朝とゴシックが正しく出ている（フォントが外れると印象が大きく変わる）
- ホーム画面に追加したときのアイコンが波形マークになっている
- 存在しないパス（例 `/xxx`）で 404 ページが出る

## 4. 独自ドメインを繋ぐ

DNS は既に Cloudflare 管理下なので、Workers の設定画面
**Settings → Domains & Routes → Add → Custom domain** に `airumix.com` を入れれば
レコードが自動作成されます。

**切り替えは動作確認が済んでから。** WordPress は切り替え完了まで残してください。

---

## 設定内容（`wrangler.jsonc`）

| キー | 値 | 意味 |
|---|---|---|
| `name` | `airumix-site` | Worker 名。`*.workers.dev` のサブドメインになる |
| `compatibility_date` | `2026-08-27` | 動作基準日。上げると挙動が変わり得るので触らない |
| `main` | `src/worker/index.ts` | `/api/contact` の中継だけを行う Worker スクリプト |
| `assets.directory` | `./dist` | 配信するディレクトリ |
| `assets.binding` | `ASSETS` | Worker スクリプトから静的アセットを返すための binding 名 |
| `assets.not_found_handling` | `404-page` | 未知のパスで `dist/404.html` を返す |
| `assets.run_worker_first` | `["/api/*"]` | `/api/*` だけ Worker に通す。他は Asset Worker が直接返す |

`not_found_handling` を `single-page-application` にすると、存在しないパスでも
`index.html` を 200 で返してしまいます。複数ページの静的サイトでは誤りなので、
`404-page` が正解です。

### 404 ページ

`src/pages/404.astro` が `dist/404.html` を生成します。ヘッダー・フッターは
他のページと共通です。

### `public/_headers`

`/_astro/*` だけ恒久キャッシュにしています。あのパスはファイル名にハッシュが
入るため、内容が変わればパスも変わります。HTML には付けていません。

このファイル自体は公開されません。Workers が設定として読み取ります。

---

## ローカルで検証した結果

`npx wrangler dev` に対して実測（2026-08-27）。

| 確認項目 | 結果 |
|---|---|
| `/` `/works/` `/terms/` `/notes/` | すべて 200 |
| `/works`（末尾スラッシュなし） | 307 → `/works/` |
| `/no-such-page` | **404** + カスタム404ページ |
| `/_headers` | 404（公開されていない） |
| `/_astro/*.css` | `public, max-age=31536000, immutable` |
| `/`（HTML） | `public, max-age=0, must-revalidate` |
| `wrangler deploy --dry-run` | 成功（dist から 22 エントリ） |
| `/api/contact`（POST, シークレット未設定） | `{"ok":false,"error":"not_configured"}` (500) |
| `/api/contact`（POST, ダミーURLへ中継） | 実際に相手先へ届き、実レスポンスを判定して返す（実測確認済み） |

---

## まだ WordPress を指しているもの

- 現時点ではありません。依頼フォームは `/form/` として自前で持ち、
  Works の全作品に実URLの YouTube 動画が入っています
  （`tmpImage` を使っている作品は0件）。

## 依頼フォームを使えるようにする（DNS切替より前に必須）

`/form/` はページとしては完成していますが、**送信先の設定がまだ済んでいません。**
Apps Script の URL を Worker のシークレットとして設定するまでは、
`/api/contact` が `{ "ok": false, "error": "not_configured" }` を返します。

手順は [`google-apps-script/README.md`](./google-apps-script/README.md) を参照。
概要は次の4ステップです。

1. Google スプレッドシートを新規作成
2. 拡張機能 → Apps Script で `google-apps-script/form-handler.gs` の中身を貼り、
   通知先メールアドレスを書き換えてウェブアプリとして公開
3. 発行された URL を Cloudflare のシークレットとして設定
   ```bash
   npx wrangler secret put APPS_SCRIPT_URL
   ```
4. デプロイし直す

設定が済むまでは、DNS を `airumix.com` へ切り替えないでください
（WordPress 側のフォームが唯一の受け皿のまま残ります）。

### フォーム送信の中継（`/api/contact`）

ブラウザは同一オリジンの `/api/contact` に POST する。そこを受ける
`src/worker/index.ts` が Apps Script の Web App へサーバー間で中継し、
実際のレスポンス（成功/失敗）をそのままブラウザへ返す。ブラウザから
Apps Script へ直接送っていた旧方式（`mode: "no-cors"`）は廃止した
—— クロスオリジンの opaque response のせいで送信結果を正確に
確認できなかったため。

ローカルで `npx wrangler dev` を使う場合は `.dev.vars`（git 管理外）に
同じ形式でシークレットを書けば、ローカルでも中継を試せる。

```
APPS_SCRIPT_URL="https://script.google.com/macros/s/xxxxxxxx/exec"
```

## GitHub

リポジトリは `https://github.com/bvrtqtq5gq-cell/-airumix-site`（ブランチ `main`）。

Workers Static Assets は CLI からのデプロイなので、push は自動デプロイを
起こしません。**コードの保管と履歴のため**に push します。

```bash
git push origin main
```

GitHub 連携による自動デプロイに移りたくなった場合は、Workers の
**Settings → Build** からリポジトリを接続できます。
