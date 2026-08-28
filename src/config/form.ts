/**
 * ご依頼フォームの送信先。
 *
 * Google Apps Script を Web App として公開した URL に差し替える。
 * 手順は google-apps-script/README.md を参照。
 *
 * 未設定のままだと /form/ はフォームを表示するが、送信は失敗する
 * （form.ts がこの文字列のままなら送信前に止めてエラー表示する）。
 */
export const FORM_ENDPOINT = "https://script.google.com/macros/s/REPLACE_ME/exec";
