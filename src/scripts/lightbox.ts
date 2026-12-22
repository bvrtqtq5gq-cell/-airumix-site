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

function videoFrame(id: string, title: string): HTMLIFrameElement {
  const frame = document.createElement("iframe");
  frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
  frame.title = title;
  frame.allow = ALLOW;
  frame.allowFullscreen = true;
  return frame;
}

/** 動画の代わりに、画像を暗く敷いた上へ担当曲を並べる */
function trackList(json: string, image: string): HTMLElement[] {
  const tracks = JSON.parse(json) as { title: string; artist: string }[];

  const bg = document.createElement("img");
  bg.className = "lb-bg";
  bg.src = image;
  bg.alt = "";

  const list = document.createElement("ul");
  list.className = "lb-tracks";
  for (const track of tracks) {
    const song = document.createElement("strong");
    song.textContent = track.title;
    const who = document.createElement("span");
    who.textContent = track.artist;
    const item = document.createElement("li");
    item.append(song, who);
    list.append(item);
  }
  return [bg, list];
}

function open(el: HTMLElement): void {
  const { videoId, tracks, image } = el.dataset;
  if ((!videoId && !tracks) || !lb || !lbStage) return;

  lastFocus = el;

  const title = el.dataset.title ?? "";
  lbStage.classList.toggle("is-tracks", !videoId);
  lbStage.replaceChildren(
    ...(videoId ? [videoFrame(videoId, title)] : trackList(tracks!, image ?? "")),
  );
  lb.setAttribute("aria-label", videoId ? "動画プレイヤー" : "担当曲の一覧");

  // 曲一覧では歌唱者を各曲の下に出すので、下部の名前欄には権利表記を出す
  if (lbTitle) lbTitle.textContent = title;
  if (lbWho) lbWho.textContent = (videoId ? el.dataset.artist : el.dataset.copyright) ?? "";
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
  const hit = (e.target as Element | null)?.closest<HTMLElement>(".card-hit[data-video-id], .card-hit[data-tracks], .stage-hit[data-tracks]");
  if (hit) open(hit);
});

lbClose?.addEventListener("click", close);
lb?.addEventListener("click", (e) => {
  if (e.target === lb) close();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lb?.classList.contains("open")) close();
});
