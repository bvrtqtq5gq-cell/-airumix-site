/**
 * ヘッダーの下線インジケーター。
 *
 * トップページでは、今スクロールして見ているセクション
 * （#works / #credits / #price / #contact）の下に下線が移動する。
 * リンクをクリックした瞬間にも先に下線を動かし、スクロールが
 * 追いつくのを待たせない。
 *
 * どのリンクも同ページ内アンカー（href="/#..."）なので、対応する
 * id を持たないページ（/works /terms /notes /404）では単に何も
 * 見つからず、下線は出ないまま — それで正しい。
 */

// 文字の下端から下線までの隙間。サイトの他の下線リンク（.more/.back の
// padding-bottom+border ぶん）に合わせた見た目のギャップ。
const GAP = 6;

const nav = document.getElementById("nav");
const ind = document.getElementById("nav-ind");

if (nav instanceof HTMLElement && ind instanceof HTMLElement) {
  const links = [...nav.querySelectorAll<HTMLAnchorElement>("a[data-section]")];

  function moveTo(link: HTMLAnchorElement | null): void {
    if (!link) {
      ind!.style.opacity = "0";
      return;
    }
    const navRect = nav!.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    ind!.style.left = `${linkRect.left - navRect.left}px`;
    ind!.style.top = `${linkRect.bottom - navRect.top + GAP}px`;
    ind!.style.width = `${linkRect.width}px`;
    ind!.style.opacity = "1";
  }

  // クリックした瞬間に先に動かす。スクロールが追いつく前のフィードバック。
  for (const link of links) {
    link.addEventListener("click", () => moveTo(link));
  }

  const sections = links
    .map((link) => {
      const id = link.dataset.section;
      const el = id ? document.getElementById(id) : null;
      return el && { link, el };
    })
    .filter((s): s is { link: HTMLAnchorElement; el: HTMLElement } => s !== null);

  if (sections.length > 0) {
    // scroll-padding-top と同じ値。アンカーで飛んだ直後、届いたセクションの
    // 上端がちょうどこの位置に来るので、判定線をここより手前にすると
    // 「まだ着いていない」と誤判定してしまう（実際に一度そうなった）。
    // +1px はサブピクセルの丸め誤差の逃げ（ぴったり同値だと稀に判定漏れする）。
    const line =
      (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--scroll-pad")) || 96) + 1;

    function updateFromScroll(): void {
      let active: HTMLAnchorElement | null = null;
      for (const { link, el } of sections) {
        if (el.getBoundingClientRect().top <= line) active = link;
      }
      moveTo(active);
    }

    let ticking = false;
    addEventListener(
      "scroll",
      () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => {
          updateFromScroll();
          ticking = false;
        });
      },
      { passive: true },
    );
    addEventListener("resize", updateFromScroll);
    updateFromScroll();
  }
}
