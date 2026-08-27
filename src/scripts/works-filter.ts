/**
 * ロールでの絞り込み。
 * 選択肢と件数はビルド時に出してあるので、ここは切り替えだけ。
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

    const role = pressed.dataset.role ?? "";
    for (const card of cards) {
      const shown = !role || card.dataset.role === role;
      card.classList.toggle("hide", !shown);
      // 絞り込みで初めて視界に入るカードが reveal 待ちのまま
      // 透明で残らないように、残す側は必ず表示状態にする
      if (shown) card.classList.add("in");
    }
  });
}
