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

  const sections = links
    .map((link) => {
      const id = link.dataset.section;
      const el = id ? document.getElementById(id) : null;
      return el && { link, el };
    })
    .filter((s): s is { link: HTMLAnchorElement; el: HTMLElement } => s !== null);

  if (sections.length > 0) {
    const last = sections[sections.length - 1];

    /* クリックしてから html{scroll-behavior:smooth} によるスクロールが
       着地するまでの間、scroll イベントで毎フレーム再計算していると、
       通過するセクションを順番に拾ってインジケーターが暴れる
       （Credits へ飛んだのに一瞬 Works や Price を経由して見える）。
       着地するまでスクロール連動の再計算を止め、クリック側が置いた
       位置をそのまま保つ。 */
    let suppressed = false;
    let fallbackTimer: number | undefined;

    function updateFromScroll(): void {
      if (suppressed) return;

      // ページ最下部まで来たら最後のリンクを強制的に current にする。
      // CTA + フッターの高さがビューポートより短いと、後述の「画面の
      // 35% ラインを通過したら」という条件だけでは、そもそも一番下の
      // セクションがそのラインまで届く前に max scroll に達してしまい、
      // 永遠に current にならない（実際に ご依頼 で起きた）。
      const atBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (atBottom) {
        moveTo(last.link);
        return;
      }

      // 判定線はヘッダー直下（旧: --scroll-pad ≒ 96px）だと高すぎて、
      // セクションがほとんど画面を通り過ぎるまで切り替わらなかった
      // （＝実際に読んでいる位置と合わない）。画面の3割強まで下げる。
      // --scroll-pad は「アンカー着地時にヘッダーへ隠れない余白」という
      // 別の役目なので、ここでは使わずビューポート依存で毎回計算する。
      const line = innerHeight * 0.35;

      let active: HTMLAnchorElement | null = null;
      for (const { link, el } of sections) {
        if (el.getBoundingClientRect().top <= line) active = link;
      }
      moveTo(active);
    }

    function endSuppress(): void {
      suppressed = false;
      clearTimeout(fallbackTimer);
      updateFromScroll();
    }

    // 'scrollend' 非対応ブラウザ向けの保険。スクロール距離が長くても
    // 収まる長さにしておく（着地が先に来れば scrollend 側が先に効く）。
    addEventListener("scrollend", endSuppress, { passive: true });

    for (const link of links) {
      link.addEventListener("click", () => {
        moveTo(link);
        suppressed = true;
        clearTimeout(fallbackTimer);
        fallbackTimer = window.setTimeout(endSuppress, 1200);
      });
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
  } else {
    // 対応するセクションが無いページでは、クリックしても
    // スクロールで上書きされる相手がいないのでそのまま動かすだけでよい。
    for (const link of links) {
      link.addEventListener("click", () => moveTo(link));
    }
  }
}
