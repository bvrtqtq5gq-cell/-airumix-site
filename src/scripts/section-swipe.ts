/**
 * ヒーロー（#stage）以外の場所での横スワイプで、Works / Credits / Price /
 * ご依頼のセクション境界まで飛ぶ。縦のスクロールは一切妨げない —— hero.ts と
 * 同じ考え方で、指の動きが横方向だとはっきりしてから初めて preventDefault
 * する（縦方向と判定されたら何もせず、ブラウザの標準スクロールに任せる）。
 */

const SWIPE_LOCK = 10; // px。ここを超えたら方向を確定する
const SWIPE_TRIGGER = 40; // px。ここを超えたら実際にセクションを送る

const navEl = document.getElementById("nav");
const hero = document.getElementById("hero");
const stageEl = document.getElementById("stage");

if (navEl instanceof HTMLElement && hero instanceof HTMLElement) {
  const stops = [
    hero,
    ...[...navEl.querySelectorAll<HTMLAnchorElement>("a[data-section]")]
      .map((link) => document.getElementById(link.dataset.section ?? ""))
      .filter((el): el is HTMLElement => el !== null),
  ];

  if (stops.length > 1) {
    let startX = 0;
    let startY = 0;
    let axis: "x" | "y" | null = null;

    document.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1 || stageEl?.contains(e.target as Node)) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        axis = null;
      },
      { passive: true },
    );

    document.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length !== 1 || stageEl?.contains(e.target as Node)) return;
        if (axis === null) {
          const dx = e.touches[0].clientX - startX;
          const dy = e.touches[0].clientY - startY;
          if (Math.abs(dx) < SWIPE_LOCK && Math.abs(dy) < SWIPE_LOCK) return;
          axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        }
        // 横方向と確定した時だけ止める。縦は最後まで標準スクロールのまま。
        if (axis === "x") e.preventDefault();
      },
      { passive: false },
    );

    document.addEventListener("touchend", (e) => {
      if (axis !== "x" || stageEl?.contains(e.target as Node)) return;
      const dx = e.changedTouches[0].clientX - startX;
      axis = null;
      if (Math.abs(dx) < SWIPE_TRIGGER) return;

      // 現在地の判定は nav-indicator.ts と同じ「画面の35%ライン」に揃える。
      const line = innerHeight * 0.35;
      let idx = 0;
      stops.forEach((el, i) => {
        if (el.getBoundingClientRect().top <= line) idx = i;
      });

      const target = dx < 0 ? stops[Math.min(idx + 1, stops.length - 1)] : stops[Math.max(idx - 1, 0)];
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}
