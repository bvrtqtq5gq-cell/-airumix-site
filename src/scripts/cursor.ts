/**
 * カーソル追従。属性を見て色と大きさを切り替えるだけで、
 * mix-blend-mode には依存しない。
 */

const fine = matchMedia("(hover:hover) and (pointer:fine)");
const reduced = matchMedia("(prefers-reduced-motion:reduce)");

if (fine.matches && !reduced.matches) {
  const ring = document.getElementById("cur");
  const dot = document.getElementById("curdot");

  if (ring && dot) {
    document.body.classList.add("cursorless");

    let mx = innerWidth / 2;
    let my = innerHeight / 2;
    let rx = mx;
    let ry = my;

    /**
     * iframe の中に入ると mousemove は親ドキュメントへ届かない。
     * リングがその場で固まって「カーソルが動かせない」ように見えるので、
     * iframe の上にいる間は自前のカーソルを隠してネイティブに戻す。
     * こうすると YouTube のコントロールも普通に扱える。
     */
    const setHidden = (hidden: boolean): void => {
      ring.classList.toggle("off", hidden);
      dot.classList.toggle("off", hidden);
      document.body.classList.toggle("cursorless", !hidden);
    };

    addEventListener(
      "mousemove",
      (e) => {
        mx = e.clientX;
        my = e.clientY;
        dot.style.transform = `translate(${mx}px,${my}px) translate(-50%,-50%)`;

        const target = e.target as Element | null;
        const dark = !!target?.closest("[data-cursor-dark]");
        const play = !!target?.closest('[data-cursor="play"]');
        const link = !!target?.closest('a,button,[role="button"]');

        ring.classList.toggle("dark", dark);
        dot.classList.toggle("dark", dark);
        ring.classList.toggle("play", play);
        ring.classList.toggle("light", play && !dark);
        ring.classList.toggle("hover", !play && link);
      },
      { passive: true },
    );

    // iframe への出入りは mouseover だけが拾える（中の移動は届かない）
    document.addEventListener(
      "mouseover",
      (e) => {
        setHidden(!!(e.target as Element | null)?.closest("iframe"));
      },
      { passive: true },
    );

    // リングだけ遅れて追いつく
    (function follow() {
      rx += (mx - rx) * 0.17;
      ry += (my - ry) * 0.17;
      ring.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`;
      requestAnimationFrame(follow);
    })();

    addEventListener("mouseleave", () => setHidden(true));
    addEventListener("mouseenter", () => setHidden(false));
  }
}
