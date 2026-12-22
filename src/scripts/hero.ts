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
};

function init({ stage, rail, track, hit }: Parts): void {
  const slides = [...stage.querySelectorAll<HTMLElement>(".slide")];
  const dots = [...rail.querySelectorAll<HTMLButtonElement>(".dot")];
  const bars = dots.map((d) => d.querySelector("i")).filter((i): i is HTMLElement => i !== null);
  const tTitle = document.getElementById("t-title");
  const tWho = document.getElementById("t-who");
  const tRoleFull = document.querySelector("#t-role .role-full");
  const tRoleShort = document.querySelector("#t-role .role-short");

  const total = slides.length;

  let cur = 0;
  let elapsed = 0;
  let fadeTimer: number | undefined;

  /** 遅延させたスライドの src/srcset を、必要になった分だけ差し込む */
  function hydrate(i: number): void {
    const img = slides[i]?.querySelector<HTMLImageElement>("img[data-src]");
    if (!img?.dataset.src) return;
    img.src = img.dataset.src;
    delete img.dataset.src;
    if (img.dataset.srcset) {
      img.srcset = img.dataset.srcset;
      delete img.dataset.srcset;
    }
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
    // .zoom は SSR 時点でどのスライドにも付けていない。ここで毎回 add する
    // ことで、初回表示のスライド0も含めて必ず scale(1) からの変化として
    // トランジションが発火する（詳しくは .slide img のコメント）。
    slides.forEach((s, n) => s.classList.toggle("zoom", n === i));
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
      if (tRoleFull) tRoleFull.textContent = slide.dataset.role ?? "";
      if (tRoleShort) tRoleShort.textContent = slide.dataset.roleShort ?? "";
      track.classList.remove("fade");
    }, FADE);

    stage.dataset.yt = id;
    // 曲一覧を持つスライドは、ボタンに中身を載せて lightbox.ts に開かせる
    const { tracks } = slide.dataset;
    for (const key of ["tracks", "image", "title", "role", "copyright"]) {
      const value = tracks ? slide.dataset[key] : undefined;
      if (value) hit.dataset[key] = value;
      else delete hit.dataset[key];
    }
    hit.disabled = !id && !tracks;
    hit.setAttribute("aria-label", tracks ? `${title}の担当曲を表示` : `${title}を再生`);
    if (id || tracks) stage.setAttribute("data-cursor", "play");
    else stage.removeAttribute("data-cursor");
  }

  /* 停止条件。ホバーでは止めない（マウスが乗っていても送り続ける）。
     キーボードでインジケーターやステージに触れている間は止める。 */
  const focusZone: Element[] = [hit, ...dots];

  function paused(): boolean {
    return (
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

  /* 矢印キーでの手動送り。ページ内にテキスト入力欄は無いが、念のため
     フォーム部品にフォーカスがある間だけは横取りしない。 */
  document.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    if (document.activeElement?.closest("input, textarea, select, [contenteditable]")) return;
    show(e.key === "ArrowLeft" ? (cur - 1 + total) % total : (cur + 1) % total);
  });

  /* スマホでのスワイプによる手動切替。指の動きが横方向だとはっきりして
     から初めて縦スクロールを止める（先に止めてしまうと、縦スクロール
     したかっただけの操作までここで奪ってしまう）。 */
  const SWIPE_LOCK = 10; // px。ここを超えたら方向を確定する
  const SWIPE_TRIGGER = 40; // px。ここを超えたら実際にスライドを送る

  let touchStartX = 0;
  let touchStartY = 0;
  let touchAxis: "x" | "y" | null = null;

  stage.addEventListener(
    "touchstart",
    (e) => {
      if (stage.classList.contains("playing") || e.touches.length !== 1) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
      touchAxis = null;
    },
    { passive: true },
  );

  stage.addEventListener(
    "touchmove",
    (e) => {
      if (e.touches.length !== 1) return;
      if (touchAxis === null) {
        const dx = e.touches[0].clientX - touchStartX;
        const dy = e.touches[0].clientY - touchStartY;
        if (Math.abs(dx) < SWIPE_LOCK && Math.abs(dy) < SWIPE_LOCK) return;
        touchAxis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
      }
      // 横方向と確定した後だけページのスクロールを止める。同時に、続けて
      // 発火する合成 click（再生ボタン）もこれで抑えられる。
      if (touchAxis === "x") e.preventDefault();
    },
    { passive: false },
  );

  stage.addEventListener("touchend", (e) => {
    if (touchAxis !== "x") return;
    const dx = e.changedTouches[0].clientX - touchStartX;
    touchAxis = null;
    if (Math.abs(dx) < SWIPE_TRIGGER) return;
    show(dx < 0 ? (cur + 1) % total : (cur - 1 + total) % total);
  });

  show(0);
  requestAnimationFrame(tick);
}

const stage = document.getElementById("stage");
const rail = document.getElementById("rail");
const track = document.getElementById("track");
const hit = document.getElementById("stage-hit");

if (stage && rail && track && hit instanceof HTMLButtonElement) {
  init({ stage, rail, track, hit });
}
