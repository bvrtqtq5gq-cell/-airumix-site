/**
 * クライアント用。maxresdefault が無い動画を hqdefault へ落とすだけ。
 * どちらも失敗したら画像を隠す。
 */
for (const img of document.querySelectorAll<HTMLImageElement>("img[data-fb]")) {
  img.addEventListener("error", function onError() {
    const fb = img.dataset.fb;
    if (fb && img.src !== fb) {
      img.src = fb;
      return;
    }
    img.removeEventListener("error", onError);
    img.style.display = "none";
  });
}
