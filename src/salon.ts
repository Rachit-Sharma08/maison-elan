import { ids, motion, visit } from "./runway";

export function arrange(el: HTMLDivElement, select: (n: number) => void) {
  const block = el.parentElement!,
    section = block.parentElement!;
  const cards = Array.from(el.querySelectorAll("button"));
  let frame = 0,
    active = -1;
  function paint() {
    frame = 0;
    const last = ids.length - 1;
    const pos = Math.max(
      0,
      Math.min(
        last,
        (last * block.offsetTop) /
          Math.max(1, section.offsetHeight - block.offsetHeight),
      ),
    );
    const fraction = Math.max(0, Math.min(1, ((pos % 1) - 0.09) / 0.82));
    const t =
      motion() || document.body.hasAttribute("data-playing")
        ? Math.floor(pos) + fraction * fraction * (3 - 2 * fraction)
        : Math.round(pos);
    const next = Math.round(t);
    if (active !== next) {
      active = next;
      select(next);
    }
    const narrow = innerWidth < 720 || el.clientWidth / el.clientHeight < 1.15;
    cards.forEach((card, i) => {
      const d = ((i - t + ids.length * 1.5) % ids.length) - ids.length / 2;
      const u = Math.abs(d),
        outer = narrow ? 1 : 2;
      card.hidden = u >= outer + 0.6;
      if (card.hidden) return;
      // Project a circular rail onto the marble stage.
      const theta = (d * Math.PI * 2) / ids.length;
      const shift = Math.sin(theta) * (narrow ? 63 : 41);
      const depth = (1 - Math.cos(theta)) * (narrow ? 2.2 : 1);
      const scale = 1 / (1 + 1.65 * depth);
      card.style.transform = `translateX(-50%) translate(${shift}vw,${-depth * 21}%) scale(${scale})`;
      card.style.setProperty("--turn", -Math.sin(theta) * 26 + "deg");
      card.style.opacity = String(Math.min(1, 1 - (u - outer) / 0.6));
      card.style.zIndex = String(Math.round(40 - 10 * u));
      card.tabIndex = i === next ? 0 : -1;
    });
  }
  function schedule() {
    if (!frame) frame = requestAnimationFrame(paint);
  }
  let x = 0,
    y = 0;
  el.onpointerdown = (e) => {
    x = e.clientX;
    y = e.clientY;
  };
  el.onpointerup = (e) => {
    const dx = e.clientX - x;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - y)) {
      e.preventDefault();
      visit((active - Math.sign(dx) + ids.length) % ids.length);
    }
  };

  const guard = (e: MouseEvent) => {
    if (e.detail && Math.abs(e.clientX - x) > 30) {
      e.preventDefault();
      e.stopPropagation();
    }
  };
  el.addEventListener("click", guard, true);
  window.addEventListener("scroll", schedule);
  window.addEventListener("resize", schedule);
  paint();
  return () => {
    cancelAnimationFrame(frame);
    el.removeEventListener("click", guard, true);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}
