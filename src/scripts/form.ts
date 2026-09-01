/**
 * ご依頼フォームの送信。
 *
 * 送信先は同一オリジンの /api/contact（src/worker/index.ts）。
 * そこが Google Apps Script の Web App へサーバー間で中継するので、
 * CORS の制約を受けず、成功/失敗を実際のレスポンスで判定できる。
 */

// うっかりタブを閉じても入力内容を失わないよう、下書きを保存しておく。
// ハニーポット（website）は対象外。
const DRAFT_KEY = "airumix-form-draft";
const DRAFT_FIELDS = ["name", "contact", "deadline", "title", "source", "message"];

function loadDraft(form: HTMLFormElement): void {
  let raw: string | null;
  try {
    raw = localStorage.getItem(DRAFT_KEY);
  } catch {
    return; // プライベートブラウジング等で使えない場合は諦める
  }
  if (!raw) return;

  let draft: Record<string, unknown>;
  try {
    draft = JSON.parse(raw);
  } catch {
    return;
  }

  for (const name of DRAFT_FIELDS) {
    const field = form.elements.namedItem(name);
    if ((field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) && typeof draft[name] === "string") {
      field.value = draft[name] as string;
    }
  }
  const agree = form.elements.namedItem("agree");
  if (agree instanceof HTMLInputElement && typeof draft.agree === "boolean") {
    agree.checked = draft.agree;
  }
}

function saveDraft(form: HTMLFormElement): void {
  const draft: Record<string, string | boolean> = {};
  for (const name of DRAFT_FIELDS) {
    const field = form.elements.namedItem(name);
    if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
      draft[name] = field.value;
    }
  }
  const agree = form.elements.namedItem("agree");
  if (agree instanceof HTMLInputElement) draft.agree = agree.checked;

  try {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // 保存できなくても致命的ではないので無視
  }
}

function clearDraft(): void {
  try {
    localStorage.removeItem(DRAFT_KEY);
  } catch {
    // 無視
  }
}

const form = document.getElementById("request-form");

if (form instanceof HTMLFormElement) {
  const submitBtn = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const status = document.getElementById("form-status");

  // ビルド時点ではなく、開いた瞬間の「今日」を基準にしたいのでクライアント側で設定する。
  const deadline = form.elements.namedItem("deadline");
  if (deadline instanceof HTMLInputElement) {
    deadline.min = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD
  }

  loadDraft(form);
  form.addEventListener("input", () => saveDraft(form));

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
        clearDraft();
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
