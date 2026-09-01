/**
 * /works/ ページ限定。横スワイプで絞り込みタブ（すべて/Mix/Rec/Live）を
 * 順番に切り替える。section-swipe.ts / hero.ts と同じ考え方で、指の動きが
 * 横方向だとはっきりしてから初めて preventDefault し、縦のスクロールは
 * 一切妨げない。
 *
 * 文字の長押しコピー（テキスト選択）との衝突を避けるため、指を置いてから
 * FILTER_SWIPE_MAX_HOLD より長く経ってから動き出した場合はスワイプ扱い
 * にしない（section-swipe.ts と同じ理由）。
 */

const FILTER_SWIPE_LOCK = 10; // px。ここを超えたら方向を確定する
const FILTER_SWIPE_TRIGGER = 40; // px。ここを超えたら実際にタブを切り替える
const FILTER_SWIPE_MAX_HOLD = 300; // ms。これより長く置いてからの動きはスワイプ扱いにしない

/** 選択済みのテキストがあるか（選択ハンドルの操作中はこれが真になる） */
function filterHasTextSelection(): boolean {
  const sel = window.getSelection();
  return !!sel && sel.toString().length > 0;
}

const filterEl = document.getElementById("filter");

if (filterEl instanceof HTMLElement) {
  const buttons = [...filterEl.querySelectorAll<HTMLButtonElement>("button")];

  if (buttons.length > 1) {
    let startX = 0;
    let startY = 0;
    let startTime = 0;
    let axis: "x" | "y" | null = null;

    document.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startTime = e.timeStamp;
        // 既に選択済みのテキストがある＝選択ハンドルをつかんだ可能性が
        // 高いので、この指の動きは最初からスワイプ扱いにしない。
        axis = filterHasTextSelection() ? "y" : null;
      },
      { passive: true },
    );

    document.addEventListener(
      "touchmove",
      (e) => {
        if (e.touches.length !== 1) return;
        if (axis === null) {
          const dx = e.touches[0].clientX - startX;
          const dy = e.touches[0].clientY - startY;
          if (Math.abs(dx) < FILTER_SWIPE_LOCK && Math.abs(dy) < FILTER_SWIPE_LOCK) return;
          const heldTooLong = e.timeStamp - startTime > FILTER_SWIPE_MAX_HOLD;
          axis = heldTooLong || filterHasTextSelection() ? "y" : Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        }
        // 横方向と確定した時だけ止める。縦は最後まで標準スクロールのまま。
        if (axis === "x") e.preventDefault();
      },
      { passive: false },
    );

    document.addEventListener("touchend", (e) => {
      if (axis !== "x" || filterHasTextSelection()) return;
      const dx = e.changedTouches[0].clientX - startX;
      axis = null;
      if (Math.abs(dx) < FILTER_SWIPE_TRIGGER) return;

      const cur = buttons.findIndex((b) => b.getAttribute("aria-pressed") === "true");
      const total = buttons.length;
      const next = dx < 0 ? (cur + 1) % total : (cur - 1 + total) % total;
      buttons[next].click();
    });
  }
}
