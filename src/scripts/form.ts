/**
 * ご依頼フォームの送信。
 *
 * 送信先は Google Apps Script の Web App（google-apps-script/README.md
 * 参照）。クロスオリジンかつ Apps Script 側が CORS ヘッダーを返さない
 * ため、fetch は mode:"no-cors" で送るしかなく、レスポンスの中身は
 * 読めない（opaque response）。つまり「サーバー側で本当に処理できたか」
 * はブラウザから確認できない —— ネットワーク自体が失敗した場合だけ
 * catch できる。必須項目の空欄チェックは HTML 標準のバリデーション
 * （required 属性）に任せているので、そこは通常通り機能する。
 */

import { FORM_ENDPOINT } from "../config/form";

const form = document.getElementById("request-form");

if (form instanceof HTMLFormElement) {
  const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = document.getElementById("form-status");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!status || !submitBtn) return;

    // 送信先が未設定のまま（google-apps-script/README.md の手順が
    // 済んでいない）なら、ここで止めて分かりやすいエラーを出す。
    if (FORM_ENDPOINT.includes("REPLACE_ME")) {
      status.textContent =
        "フォームの送信先が未設定です（google-apps-script/README.md の手順を先に完了してください）。";
      status.dataset.state = "error";
      return;
    }

    // ハニーポット。人間には見えない欄が埋まっていたら、
    // 何もせず成功したふりだけして終わる。
    const honeypot = form.querySelector<HTMLInputElement>('[name="website"]');
    if (honeypot?.value) {
      showSuccess(form, status);
      return;
    }

    submitBtn.disabled = true;
    status.textContent = "送信しています…";
    status.dataset.state = "pending";

    try {
      await fetch(FORM_ENDPOINT, {
        method: "POST",
        mode: "no-cors",
        body: new FormData(form),
      });
      showSuccess(form, status);
    } catch {
      status.textContent = "送信に失敗しました。通信環境をご確認のうえ、もう一度お試しください。";
      status.dataset.state = "error";
      submitBtn.disabled = false;
    }
  });
}

function showSuccess(form: HTMLFormElement, status: HTMLElement): void {
  form.hidden = true;
  status.textContent = "送信しました。ご連絡までしばらくお待ちください。";
  status.dataset.state = "success";
}
