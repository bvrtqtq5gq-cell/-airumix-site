/**
 * ヒーローのスライドショー。
 *
 * 時間管理は requestAnimationFrame の1本だけ。setInterval と CSS transition を
 * 併用すると、ホバー停止・タブ復帰・手動切替のたびにインジケーターとタイマーが
 * ズレる。経過時間を自分で積算し、インジケーターは毎フレーム scaleX で描く。
 *
 * 作品データは各 .slide の data-* から読む。works.ts をクライアントへ送らない。
 */

const SPAN = 2800; // 1枚あたりの表示時間(ms)
const FADE = 200; // 曲名の入れ替え

type Parts = {
  stage: HTMLElement;
  rail: HTMLElement;
  track: HTMLElement;
  hit: HTMLButtonElement;
  toggle: HTMLElement;
  count: HTMLElement;
};

function init({ stage, rail, track, hit, toggle, count }: Parts): void {
  const slides = [...stage.querySelectorAll<HTMLElement>(".slide")];
  const dots = [...rail.querySelectorAll<HTMLButtonElement>(".dot")];
  const bars = dots.map((d) => d.querySelector("i")).filter((i): i is HTMLElement => i !== null);
  const tTitle = document.getElementById("t-title");
  const tWho = document.getElementById("t-who");
  const tRole = document.getElementById("t-role");

  const total = slides.length;
  const totalLabel = String(total).padStart(2, "0");

  let cur = 0;
  let elapsed = 0;
  let userPaused = false;
  let fadeTimer: number | undefined;

  /** 遅延させたスライドの src を、必要になった分だけ差し込む */
  function hydrate(i: number): void {
    const img = slides[i]?.querySelector<HTMLImageElement>("img[data-src]");
    if (!img?.dataset.src) return;
    img.src = img.dataset.src;
    delete img.dataset.src;
  }

  function paintBars(p: number): void {
    bars.forEach((bar, n) => {
      bar.style.transform = `scaleX(${n === cur ? p : 0})`;
    });
  }

  /** 再生をやめてサムネイルの状態に戻す */
  function stopPlayback(): void {
    if (!stage.classList.contains("playing")) return;
    for (const frame of stage.querySelectorAll("iframe")) frame.remove();
    stage.classList.remove("playing");
  }

  function show(i: number): void {
    // 再生中に手動で切り替えたとき、iframe が上に残っていると
    // スライドだけ替わって画面は動かず、ボタンが効かないように見える。
    // 自動送りは playing 中は止まっているので、ここに来るのは手動操作だけ。
    stopPlayback();

    cur = i;
    elapsed = 0;

    hydrate(i);
    hydrate((i + 1) % total); // 先読みは1枚先まで

    slides.forEach((s, n) => s.classList.toggle("on", n === i));
    dots.forEach((d, n) => d.setAttribute("aria-current", n === i ? "true" : "false"));
    paintBars(0);

    const slide = slides[i];
    const id = slide.dataset.videoId ?? "";
    const title = slide.dataset.title ?? "";

    clearTimeout(fadeTimer);
    track.classList.add("fade");
    fadeTimer = window.setTimeout(() => {
      if (tTitle) tTitle.textContent = title;
      if (tWho) tWho.textContent = slide.dataset.artist ?? "";
      if (tRole) tRole.textContent = slide.dataset.role ?? "";
      count.textContent = `${String(i + 1).padStart(2, "0")} / ${totalLabel}`;
      track.classList.remove("fade");
    }, FADE);

    stage.dataset.yt = id;
    hit.disabled = !id;
    hit.setAttribute("aria-label", `${title}を再生`);
    if (id) stage.setAttribute("data-cursor", "play");
    else stage.removeAttribute("data-cursor");
  }

  /* 停止条件。ホバーでは止めない（マウスが乗っていても送り続ける）。
     一時停止ボタン自身にフォーカスが乗っている間も止めない。止めてしまうと
     「再生」を押しても動き出さず、ボタンが壊れて見える。 */
  const focusZone: Element[] = [hit, ...dots];

  function paused(): boolean {
    return (
      userPaused ||
      document.hidden ||
      stage.classList.contains("playing") ||
      document.getElementById("lb")?.classList.contains("open") === true ||
      focusZone.includes(document.activeElement as Element)
    );
  }

  let last = performance.now();

  function tick(now: number): void {
    const dt = Math.min(now - last, 100); // タブ復帰時の巨大な差分を弾く
    last = now;
    if (!paused()) {
      elapsed += dt;
      if (elapsed >= SPAN) show((cur + 1) % total);
      else paintBars(elapsed / SPAN);
    }
    requestAnimationFrame(tick);
  }

  function setPaused(next: boolean): void {
    userPaused = next;
    if (next) toggle.setAttribute("data-paused", "");
    else toggle.removeAttribute("data-paused");
    toggle.setAttribute("aria-label", next ? "スライドショーを再生" : "スライドショーを一時停止");
  }

  toggle.addEventListener("click", () => setPaused(!userPaused));

  // 動きを減らす設定では自動送りを止めて出す。再生は本人の意思で選べる。
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) setPaused(true);

  rail.addEventListener("click", (e) => {
    const dot = (e.target as Element | null)?.closest<HTMLElement>(".dot");
    if (dot?.dataset.i) show(Number(dot.dataset.i));
  });

  // ロード演出が終わったら clip-path を外し、合成レイヤーを残さない
  stage.addEventListener("animationend", () => stage.classList.remove("intro"), { once: true });

  /* その場で iframe に差し替え（ファサード） */
  hit.addEventListener("click", () => {
    const id = stage.dataset.yt;
    if (!id || stage.classList.contains("playing")) return;
    stage.classList.add("playing");

    const frame = document.createElement("iframe");
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;
    frame.title = slides[cur].dataset.title ?? "";
    frame.allow =
      "accelerometer; autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share";
    frame.allowFullscreen = true;
    stage.appendChild(frame);
  });

  show(0);
  requestAnimationFrame(tick);
}

const stage = document.getElementById("stage");
const rail = document.getElementById("rail");
const track = document.getElementById("track");
const hit = document.getElementById("stage-hit");
const toggle = document.getElementById("hero-toggle");
const count = document.getElementById("hero-count");

if (stage && rail && track && hit instanceof HTMLButtonElement && toggle && count) {
  init({ stage, rail, track, hit, toggle, count });
}
