/**
 * クライアント用。ファサード方式のディスパッチャ。
 *
 * クリックされるまで iframe は 1 つも作らない。
 * data-mode で挙動を振り分ける:
 *   inline   … その場でサムネをプレイヤーに差し替える（ヒーロー）
 *   lightbox … ページ末尾の単一モーダルで再生する（Works）
 */

const ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share";

function embedUrl(id: string): string {
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
}

function createIframe(id: string, title: string): HTMLIFrameElement {
  const frame = document.createElement("iframe");
  frame.src = embedUrl(id);
  frame.title = title;
  frame.allow = ALLOW;
  frame.allowFullscreen = true;
  return frame;
}

/* ---------------- lightbox ---------------- */

const lb = document.getElementById("lb");
const lbStage = document.getElementById("lb-stage");
const lbClose = document.getElementById("lb-close");
const lbTitle = document.getElementById("lb-title");
const lbArtist = document.getElementById("lb-artist");
const lbRole = document.getElementById("lb-role");

let lastFocus: HTMLElement | null = null;

function openLightbox(el: HTMLElement): void {
  const id = el.dataset.videoId;
  if (!id || !lb || !lbStage) return;

  lastFocus = document.activeElement as HTMLElement | null;

  const title = el.dataset.title ?? "";
  lbStage.replaceChildren(createIframe(id, title));
  if (lbTitle) lbTitle.textContent = title;
  if (lbArtist) lbArtist.textContent = el.dataset.artist ?? "";
  if (lbRole) lbRole.textContent = el.dataset.role ?? "";

  lb.classList.add("open");
  document.body.classList.add("locked");
  lbClose?.focus();
}

function closeLightbox(): void {
  if (!lb || !lbStage) return;
  lb.classList.remove("open");
  document.body.classList.remove("locked");
  lbStage.replaceChildren(); // iframe 破棄 = 再生停止
  lastFocus?.focus();
}

/* ---------------- inline ---------------- */

function playInline(el: HTMLElement): void {
  const id = el.dataset.videoId;
  if (!id || el.classList.contains("playing")) return;
  el.classList.add("playing");
  el.appendChild(createIframe(id, el.dataset.title ?? ""));
}

/* ---------------- dispatch ---------------- */

document.addEventListener("click", (e) => {
  const target = e.target as Element | null;
  const stage = target?.closest<HTMLElement>("[data-mode][data-video-id]");
  if (!stage) return;

  if (stage.dataset.mode === "inline") playInline(stage);
  else if (stage.dataset.mode === "lightbox") openLightbox(stage);
});

lbClose?.addEventListener("click", closeLightbox);
lb?.addEventListener("click", (e) => {
  if (e.target === lb) closeLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lb?.classList.contains("open")) closeLightbox();
});
