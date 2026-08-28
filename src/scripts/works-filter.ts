/**
 * ロールでの絞り込み。
 * 選択肢はビルド時に出してあるので、ここは切り替えだけ。
 *
 * カードは data-roles に空白区切りでカテゴリを1つ以上持つ
 * （Rec / Mix / Mastering の作品なら "Rec Mix"）。選んだカテゴリが
 * その中に含まれていれば表示する。
 */

const filter = document.getElementById("filter");
const grid = document.getElementById("works-grid");

if (filter && grid) {
  const buttons = [...filter.querySelectorAll<HTMLButtonElement>("button")];
  const cards = [...grid.querySelectorAll<HTMLElement>("article")];

  filter.addEventListener("click", (e) => {
    const pressed = (e.target as Element | null)?.closest<HTMLButtonElement>("button");
    if (!pressed) return;

    for (const b of buttons) b.setAttribute("aria-pressed", String(b === pressed));

    const category = pressed.dataset.category ?? "";
    for (const card of cards) {
      const categories = card.dataset.roles?.split(" ") ?? [];
      const shown = !category || categories.includes(category);
      card.classList.toggle("hide", !shown);
      // 絞り込みで初めて視界に入るカードが reveal 待ちのまま
      // 透明で残らないように、残す側は必ず表示状態にする
      if (shown) card.classList.add("in");
    }
  });
}
