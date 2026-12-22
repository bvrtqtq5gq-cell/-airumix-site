/**
 * AiruMix ご依頼フォームの受信側。
 * このスクリプト自体はどのスプレッドシートに紐づけて開いても構わない
 * （書き込み先は下の SPREADSHEET_ID / SHEET_NAME で指定するため）。
 * セットアップ手順は同じフォルダの README.md。
 */

// 通知メールの宛先。ここだけ書き換える。
const NOTIFY_EMAIL = "your-address@example.com";

// 書き込み先のスプレッドシート（URL の /d/ と /edit の間の文字列）とシート名。
const SPREADSHEET_ID = "18tcjqYuJXnu20nCGsWhKv2dmJzoDZhbkLaTNqQQtcwc";
const SHEET_NAME = "form";

// スプレッドシートの1行目に入れる見出し。この順で列が並ぶ。
// 既存シートに見出しが既にある場合はそれを尊重し、ここでは上書きしない
// （下の firstRow チェックが空の場合のみ書き込む）。
const HEADERS = [
  "送信日時",
  "名前（活動名）",
  "連絡先（X ID or Email）",
  "ご希望納期",
  "曲名",
  "録音済み音源",
  "その他要望等",
];

function doPost(e) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);

  // 1行目が空、またはヘッダーが古い場合は書き直す
  const firstRow = sheet.getRange(1, 1, 1, HEADERS.length).getValues()[0];
  if (firstRow.join("") === "") {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  }

  const p = e.parameter;

  // ハニーポット。人間には見えない項目が埋まっていたら、シートにも
  // メールにも残さず黙って終わる（スパム対策）。
  if (p["website"]) {
    return ContentService.createTextOutput(JSON.stringify({ ok: true }));
  }

  const row = [
    new Date(),
    p["name"] || "",
    p["contact"] || "",
    p["deadline"] || "",
    p["title"] || "",
    p["source"] || "",
    p["message"] || "",
  ];
  // 入力が数式として実行されないよう、= + - @ などで始まる文字列は
  // 先頭に ' を付けて文字として書き込む（シート上では ' は表示されない）。
  sheet.appendRow(
    row.map((v) => (typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? "'" + v : v)),
  );

  const body = HEADERS.slice(1)
    .map((label, i) => `${label}：${row[i + 1] || "（空欄）"}`)
    .join("\n");

  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: `【AiruMix】ご依頼フォーム送信：${p["name"] || "名前未記入"}`,
    body,
  });

  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(
    ContentService.MimeType.JSON,
  );
}
