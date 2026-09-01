/**
 * ヒーロー（#stage）以外の場所での横スワイプで、Works / Credits / Price /
 * ご依頼のセクション境界まで飛ぶ。縦のスクロールは一切妨げない —— hero.ts と
 * 同じ考え方で、指の動きが横方向だとはっきりしてから初めて preventDefault
 * する（縦方向と判定されたら何もせず、ブラウザの標準スクロールに任せる）。
 *
 * 文字の長押しコピー（テキスト選択）は、指を置いてからしばらく静止した後に
 * 選択ハンドルをわずかに動かす操作になるため、見た目上は「ゆっくり始まる
 * 横方向の動き」として一致しうる。SWIPE_MAX_HOLD より前に横方向が確定
 * しなかった場合は、それ以降どれだけ動いても横スワイプ扱いにしない
 * （＝preventDefault を呼ばず、ブラウザ標準のテキスト選択に任せる）。
 */

const SWIPE_LOCK = 10; // px。ここを超えたら方向を確定する
const SWIPE_TRIGGER = 40; // px。ここを超えたら実際にセクションを送る
const SWIPE_MAX_HOLD = 300; // ms。これより長く置いてからの動きはスワイプ扱いにしない

/** 選択済みのテキストがあるか（選択ハンドルの操作中はこれが真になる） */
function sectionHasTextSelection(): boolean {
  const sel = window.getSelection();
  return !!sel && sel.toString().length > 0;
}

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
    let axis: "x" | "y" | null = null;

    document.addEventListener(
      "touchstart",
      (e) => {
        if (e.touches.length !== 1 || stageEl?.contains(e.target as Node)) return;
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startTime = e.timeStamp;
        // 既に選択済みのテキストがある＝選択ハンドルをつかんだ可能性が
        // 高いので、この指の動きは最初からスワイプ扱いにしない。
        axis = sectionHasTextSelection() ? "y" : null;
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
          // 動き出すまでに長く置かれていたら、長押し（テキスト選択など）と
          // みなしてスワイプ扱いにしない。"y" 扱いにすれば以降 preventDefault
          // されず、ブラウザ標準の挙動（選択・スクロール）に任せられる。
          const heldTooLong = e.timeStamp - startTime > SWIPE_MAX_HOLD;
          axis = heldTooLong || sectionHasTextSelection() ? "y" : Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        }
        // 横方向と確定した時だけ止める。縦は最後まで標準スクロールのまま。
        if (axis === "x") e.preventDefault();
      },
      { passive: false },
    );

    document.addEventListener("touchend", (e) => {
      if (axis !== "x" || stageEl?.contains(e.target as Node) || sectionHasTextSelection()) return;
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
