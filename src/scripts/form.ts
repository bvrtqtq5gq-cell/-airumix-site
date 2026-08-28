/**
 * ご依頼フォームの送信。
 *
 * 送信先は同一オリジンの /api/contact（src/worker/index.ts）。
 * そこが Google Apps Script の Web App へサーバー間で中継するので、
 * CORS の制約を受けず、成功/失敗を実際のレスポンスで判定できる。
 */

const form = document.getElementById("request-form");

if (form instanceof HTMLFormElement) {
  const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = document.getElementById("form-status");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!status || !submitBtn) return;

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
      const res = await fetch("/api/contact", {
        method: "POST",
        body: new FormData(form),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;

      if (res.ok && data?.ok) {
        showSuccess(form, status);
      } else {
        showError(status, submitBtn);
      }
    } catch {
      showError(status, submitBtn);
    }
  });
}

function showSuccess(form: HTMLFormElement, status: HTMLElement): void {
  form.hidden = true;
  status.textContent = "送信しました。ご連絡までしばらくお待ちください。";
  status.dataset.state = "success";
}

function showError(status: HTMLElement, submitBtn: HTMLButtonElement): void {
  status.textContent = "送信に失敗しました。通信環境をご確認のうえ、もう一度お試しください。";
  status.dataset.state = "error";
  submitBtn.disabled = false;
}
