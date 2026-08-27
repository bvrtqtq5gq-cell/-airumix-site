/** [data-reveal] を一度だけ .in にする */

const io = new IntersectionObserver(
  (entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add("in");
      io.unobserve(en.target);
    }
  },
  { rootMargin: "0px 0px -12% 0px" },
);

for (const el of document.querySelectorAll("[data-reveal]")) io.observe(el);
