/**
 * ヒーロー（#stage）以外の場所で縦方向にすばやくスワイプ（フリック）すると、
 * Works / Credits / Price / ご依頼のセクション境界まで飛ぶ。
 *
 * 通常のゆっくりしたスクロール（読んでいる最中）は一切妨げない —— touchmove
 * を横取りしてpreventDefaultすることは無いので、ブラウザの標準スクロールは
 * そのまま動く。ここでは touchend の時点で「短時間で大きく動いたか」だけを
 * 見て、フリックと判定できたときだけ次/前のセクションへ寄せる。
 */

const MIN_DISTANCE = 50; // px。これ未満は無視
const MIN_VELOCITY = 0.4; // px/ms。ゆっくりの読みスクロールとフリックを区別する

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
    let startTime = 0;

    document.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1 || stageEl?.contains(e.target as Node)) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startTime = e.timeStamp;
      },
      { passive: true },
    );

    document.addEventListener(
      "touchend",
      (e) => {
        if (stageEl?.contains(e.target as Node)) return;

        const touch = e.changedTouches[0];
        const dx = touch.clientX - startX;
        const dy = touch.clientY - startY;
        const dt = e.timeStamp - startTime;

        if (Math.abs(dy) <= Math.abs(dx)) return; // 横方向の動きの方が大きい
        if (Math.abs(dy) < MIN_DISTANCE || dt <= 0) return;
        if (Math.abs(dy) / dt < MIN_VELOCITY) return; // ゆっくりの通常スクロール

        // 判定線は nav-indicator.ts と同じ「画面の35%ライン」に揃える。
        const line = innerHeight * 0.35;
        let idx = 0;
        stops.forEach((el, i) => {
          if (el.getBoundingClientRect().top <= line) idx = i;
        });

        const target = dy < 0 ? stops[Math.min(idx + 1, stops.length - 1)] : stops[Math.max(idx - 1, 0)];
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      },
      { passive: true },
    );
  }
}
