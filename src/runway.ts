// Keep native page scrolling for touch, trackpads, scrollbars and assistive technology.
export const motion = () =>
  !matchMedia("(prefers-reduced-motion: reduce)").matches;
export const step = () =>
  Math.round(Math.min(285, Math.max(170, innerHeight * 0.3)));
export function runway(el: HTMLElement, select: (n: number) => void) {
  const tiles = Array.from(el.querySelectorAll<HTMLButtonElement>(".figure"));
  const stage = el.querySelector<HTMLElement>(".stage")!;
  const count = tiles.length,
    last = count - 1;
  const page = () => scrollY / step();
  const move = (n: number) =>
    window.scrollTo({
      top: n * step(),
      behavior: motion() ? "smooth" : "instant",
    });
  let idle = 0,
    frame = 0,
    down = false,
    previous = 0,
    landing = false;
  function resize() {
    el.style.height = stage.offsetHeight + last * step() + "px";
    paint();
  }
  function paint() {
    frame = 0;
    const t = Math.max(0, Math.min(last, page()));
    const n = Math.round(t);
    select(n);
    const v = motion() || document.body.hasAttribute("data-playing") ? t : n;
    const mobile = innerWidth < 720;
    tiles.forEach((tile, i) => {
      const d = ((i - v + 1.5 * count) % count) - count / 2,
        u = Math.abs(d);
      tile.tabIndex = u < 0.5 ? 0 : -1;
      tile.style.visibility = u >= 3 ? "hidden" : "visible";
      if (u >= 3) return;
      const s =
        1 -
        (mobile ? 0.61 : 0.51) * Math.min(1, u) -
        0.175 * Math.max(0, u - 1);
      const shift =
        Math.sign(d) *
        (Math.min(1, u) * (mobile ? 39 : 24) +
          Math.max(0, u - 1) * (mobile ? 26 : 14));
      tile.style.transform =
        "translate(-50%,-50%) translateX(" + shift + "vw) scale(" + s + ")";
      tile.style.opacity = String(Math.min(1, 3 - u));
      tile.style.zIndex = String(Math.round(30 - u * 10));
      tile.style.pointerEvents = u > 2.5 ? "none" : "auto";
    });
  }
  function settle() {
    const n = page();
    if (
      document.body.hasAttribute("data-playing") ||
      down ||
      n <= 0 ||
      n >= last ||
      Math.abs(n - Math.round(n)) < 0.01
    )
      return;
    const target =
      Math.abs(n - previous) > 0.13 && Math.abs(n - previous) < 0.5
        ? previous + Math.sign(n - previous)
        : Math.round(n);
    previous = target;
    landing = true;
    move(target);
  }
  function scroll() {
    if (!frame) frame = requestAnimationFrame(paint);
    clearTimeout(idle);
    if (Math.abs(page() - Math.round(page())) < 0.01) {
      previous = Math.round(page());
      landing = false;
    }
    if (page() > last) {
      previous = last;
      landing = false;
      return;
    }
    idle = window.setTimeout(settle, 130);
  }
  function wheel(e: WheelEvent) {
    if (
      e.ctrlKey ||
      e.defaultPrevented ||
      document.querySelector("dialog[open]") ||
      page() > last + 0.01
    )
      return;
    const delta = e.deltaMode ? e.deltaY * 32 : e.deltaY;
    // A conventional mouse notch selects one look. Free scrolling resumes at both edges.
    if (Math.abs(delta) < 75 || Math.abs(delta) > 160 || Math.abs(e.deltaX) > 2)
      return;
    const from = landing ? previous : Math.round(page()),
      dest = from + Math.sign(delta);
    if (dest < 0 || dest > last) return;
    e.preventDefault();
    clearTimeout(idle);
    landing = true;
    previous = dest;
    move(dest);
  }
  function key(e: KeyboardEvent) {
    if (document.querySelector("dialog[open]") || page() > last + 0.01) return;
    if (e.key === "ArrowLeft" || e.key === "ArrowRight")
      move(
        (Math.round(page()) + count + (e.key === "ArrowLeft" ? -1 : 1)) % count,
      );
  }
  const start = () => {
    down = true;
    clearTimeout(idle);
  };
  const end = () => {
    down = false;
    scroll();
  };
  resize();
  const events = new AbortController();
  const opts = { signal: events.signal };
  window.addEventListener("resize", resize, opts);
  window.addEventListener("scroll", scroll, opts);
  window.addEventListener("keydown", key, opts);
  window.addEventListener("wheel", wheel, { ...opts, passive: false });
  window.addEventListener("touchstart", start, { ...opts, passive: true });
  window.addEventListener("touchend", end, opts);
  window.addEventListener("touchcancel", end, opts);
  return () => {
    events.abort();
    clearTimeout(idle);
    cancelAnimationFrame(frame);
  };
}

export const ids = [2, 5, 10, 11, 12, 17, 18, 19, 20, 21, 22];
export function visit(i: number) {
  const a = document.getElementById("atelier")!,
    b = a.querySelector<HTMLElement>(".salon")!;
  window.scrollTo({
    top:
      a.offsetTop -
      document.querySelector("header")!.offsetHeight +
      ((a.offsetHeight - b.offsetHeight) * i) / (ids.length - 1),
    behavior: motion() ? "smooth" : "instant",
  });
}
