# デプロイ手順（Cloudflare Pages / GitHub 連携）

## 0. その前に：LAN 経由でスマホから見る

Cloudflare を待たずに実機確認できます。PC とスマホが同じ Wi-Fi にいることが前提です。

```bash
npm run build && npm run preview -- --host
```

ビルド成果物そのものを配信するので、本番と同じ HTML／CSS／JS です。

`Network:` の下に URL が並びますが、**この PC は仮想アダプタが多く 250 行以上出ます。**
使うのは Wi-Fi アダプタのアドレスだけなので、先にこれで確認してください。

```powershell
Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -eq 'Wi-Fi' } | Select-Object IPAddress
```

出てきたアドレスに `:4321` を付けた URL（例 `http://192.168.45.34:4321/`）を
スマホのブラウザで開きます。

Windows のファイアウォールで Node の受信を許可するか聞かれたら、
「プライベートネットワーク」のみ許可してください。

止めるときは `npx astro preview stop` です。

---

## 1. GitHub にリポジトリを作る

ブランチは **`main`** です（GitHub / Cloudflare の既定に合わせてあります）。

空のリポジトリを作ってください（README・.gitignore・ライセンスは追加しない）。
プライベートで問題ありません。Cloudflare Pages はプライベートリポジトリも読めます。

作成後、リモートを登録して push します。

```bash
git remote add origin https://github.com/<ユーザー名>/airumix-site.git
```

```bash
git push -u origin main
```

初回 push で GitHub の認証を求められます（ブラウザが開くか、
Git Credential Manager のダイアログが出ます）。

## 2. Cloudflare Pages でプロジェクトを作る

Cloudflare ダッシュボード → **Workers & Pages** → **Create** → **Pages** →
**Connect to Git** から、作成したリポジトリを選びます。

ビルド設定はこの4つだけです。

| 項目 | 値 |
|---|---|
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | （空欄のまま） |

Production branch は **`main`**。

### Node.js のバージョン

リポジトリ直下の `.nvmrc` に `22.12.0` を置いてあるので、Pages はこれを読みます。
Astro 7.2.8 は `node >=22.12.0` を要求し、Pages の既定 Node はこれより古いため、
この指定が無いとビルドが落ちます。

`.nvmrc` が効かない場合は、環境変数に以下を追加してください。

- **Variable name**: `NODE_VERSION`
- **Value**: `22.12.0`

依存のインストールは `package-lock.json` があるので Pages が自動で行います。

## 3. プレビュー URL で確認

初回ビルドが終わると `https://<プロジェクト名>.pages.dev` が発行されます。
以降は push するたびに自動デプロイされ、`main` 以外のブランチや PR には
ブランチ単位のプレビュー URL も自動で付きます。

**この URL をスマホで開いて確認してください。** 見るべき箇所：

- ヒーローのスライドが自動で送られ、下のバーをタップするとその作品へ移る
- スライドをタップすると YouTube がその場で再生される（別ページに飛ばない）
- カーソル追従がタッチデバイスでは無効になっている（ネイティブのまま）
- `/works` の絞り込みが動く
- 明朝とゴシックが正しく出ている（フォントが外れると印象が大きく変わる）
- ホーム画面に追加したときのアイコンが波形マークになっている

## 4. 独自ドメインを繋ぐ

DNS は既に Cloudflare 管理下なので、Pages プロジェクトの
**Custom domains** → **Set up a custom domain** に `airumix.com` を入れるだけで
レコードが自動作成されます。

**切り替えは動作確認が済んでから。** WordPress は切り替え完了まで残してください。

---

## 補足

### なぜ wrangler の直アップロードにしないか

`npx wrangler pages deploy dist` の方が手数は少ないのですが、
**Direct Upload で作ったプロジェクトは後から Git 連携に切り替えられません。**
Cloudflare のドキュメントに以下の記述があります。

> If you choose Direct Upload, you cannot switch to Git integration later.

自動デプロイに移りたくなった時点でプロジェクトを作り直すことになるので、
最初から Git 連携で作ります。急いで1回だけ上げたい場合は直アップロードでも
構いませんが、その前提で選んでください。

### `public/_headers`

Cloudflare Pages がビルド出力直下の `_headers` を読み、ヘッダーを付けます。
`/_astro/*` はファイル名にハッシュが入る（内容が変わればパスも変わる）ので、
この範囲だけ恒久キャッシュにしています。HTML には付けていません。

### まだ WordPress を指しているもの

- **依頼フォーム** — `https://airumix.com/form/`（絶対URL）。
  DNS を切り替えると WordPress が消えるため、**フォーム移行はドメイン切替より前に
  済ませる必要があります。**
- **Works の暫定サムネイル7件** — `airumix.com/wp-content/...` を直参照しています。
  こちらも同様に、DNS 切替前に YouTube URL へ差し替えるか、
  画像をリポジトリへ取り込む必要があります。
