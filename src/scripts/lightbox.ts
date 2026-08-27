/**
 * Works カードのライトボックス再生。
 *
 * ファサード方式：クリックされるまで iframe は 1 つも作らない。
 * 閉じたら iframe を破棄して再生を止める。
 * カードは data-* を持つだけで、モーダルはページに 1 つ。
 */

const ALLOW =
  "accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share";

const lb = document.getElementById("lb");
const lbStage = document.getElementById("lb-stage");
const lbClose = document.getElementById("lb-close");
const lbTitle = document.getElementById("lb-title");
const lbWho = document.getElementById("lb-who");
const lbRole = document.getElementById("lb-role");

let lastFocus: HTMLElement | null = null;

function open(el: HTMLElement): void {
  const id = el.dataset.videoId;
  if (!id || !lb || !lbStage) return;

  lastFocus = el;

  const title = el.dataset.title ?? "";
  const frame = document.createElement("iframe");
  frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
  frame.title = title;
  frame.allow = ALLOW;
  frame.allowFullscreen = true;
  lbStage.replaceChildren(frame);

  if (lbTitle) lbTitle.textContent = title;
  if (lbWho) lbWho.textContent = el.dataset.artist ?? "";
  if (lbRole) lbRole.textContent = el.dataset.role ?? "";

  lb.classList.add("open");
  document.body.classList.add("locked");
  lbClose?.focus();
}

function close(): void {
  if (!lb || !lbStage) return;
  lb.classList.remove("open");
  document.body.classList.remove("locked");
  lbStage.replaceChildren(); // iframe 破棄 = 再生停止
  lastFocus?.focus();
}

document.addEventListener("click", (e) => {
  const hit = (e.target as Element | null)?.closest<HTMLElement>(".card-hit[data-video-id]");
  if (hit) open(hit);
});

lbClose?.addEventListener("click", close);
lb?.addEventListener("click", (e) => {
  if (e.target === lb) close();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lb?.classList.contains("open")) close();
});
