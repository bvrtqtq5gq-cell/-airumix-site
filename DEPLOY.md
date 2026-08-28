# デプロイ手順（Cloudflare Workers / Static Assets）

Astro の静的出力（`dist`）を Workers の静的アセットとして配信します。
SSR は使わないので Worker スクリプト（`main`）は置いていません。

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
| `assets.directory` | `./dist` | 配信するディレクトリ |
| `assets.not_found_handling` | `404-page` | 未知のパスで `dist/404.html` を返す |

`main` は指定していません。Worker スクリプトなしのアセット専用構成です。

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

---

## まだ WordPress を指しているもの

- 現時点ではありません。依頼フォームは `/form/` として自前で持ち、
  Works の全作品に実URLの YouTube 動画が入っています
  （`tmpImage` を使っている作品は0件）。

## 依頼フォームを使えるようにする（DNS切替より前に必須）

`/form/` はページとしては完成していますが、**送信先の設定がまだ済んでいません。**
`src/config/form.ts` の `FORM_ENDPOINT` がプレースホルダーのままだと、
フォーム自体は表示されるものの送信時にエラーになります。

手順は [`google-apps-script/README.md`](./google-apps-script/README.md) を参照。
概要は次の3ステップです。

1. Google スプレッドシートを新規作成
2. 拡張機能 → Apps Script で `google-apps-script/form-handler.gs` の中身を貼り、
   通知先メールアドレスを書き換えてウェブアプリとして公開
3. 発行された URL を `src/config/form.ts` の `FORM_ENDPOINT` に設定してデプロイ

設定が済むまでは、DNS を `airumix.com` へ切り替えないでください
（WordPress 側のフォームが唯一の受け皿のまま残ります）。

## GitHub

リポジトリは `https://github.com/bvrtqtq5gq-cell/-airumix-site`（ブランチ `main`）。

Workers Static Assets は CLI からのデプロイなので、push は自動デプロイを
起こしません。**コードの保管と履歴のため**に push します。

```bash
git push origin main
```

GitHub 連携による自動デプロイに移りたくなった場合は、Workers の
**Settings → Build** からリポジトリを接続できます。
