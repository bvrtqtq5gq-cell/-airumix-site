/**
 * クライアント用。maxresdefault が無い動画を hqdefault へ落とすだけ。
 * どちらも失敗したら消す。
 *
 * data-src で遅延させたスライドにも先にハンドラを張っておく必要があるので、
 * src が入る前の <img> にも登録する。
 */
for (const img of document.querySelectorAll<HTMLImageElement>("img[data-fb]")) {
  img.addEventListener("error", function onError() {
    const fb = img.dataset.fb;
    if (fb && !img.src.endsWith(fb)) {
      img.src = fb;
      return;
    }
    img.removeEventListener("error", onError);
    img.style.opacity = "0";
  });
}
