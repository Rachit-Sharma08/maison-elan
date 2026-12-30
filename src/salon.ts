import { ids, motion, visit } from "./runway";

// Key the studio whites once on load, keeping the original photo for the shop.
export function portrait(photo: HTMLImageElement) {
  const canvas = photo.nextElementSibling as HTMLCanvasElement;
  const h = (canvas.height = Math.min(photo.naturalHeight, 1440));
  const w = (canvas.width = Math.round(
    (photo.naturalWidth * h) / photo.naturalHeight,
  ));
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(photo, 0, 0, w, h);
  const frame = ctx.getImageData(0, 0, w, h),
    data = frame.data;
  for (let i = 0; i < data.length; i += 4) {
    const min = Math.min(data[i], data[i + 1], data[i + 2]);
    const y = i / (4 * w * h);
    const a = Math.min(1, Math.max(0, (253 - min) / (y > 0.89 ? 55 : 19)));
    data[i + 3] *= a;
    if (a > 0 && a < 1)
      for (let c = 0; c < 3; c++)
        data[i + c] = Math.max(0, 255 - (255 - data[i + c]) / a);
  }
  ctx.putImageData(frame, 0, 0);
  photo.hidden = true;
  canvas.hidden = false;
}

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
      const near = Math.min(1, u),
        far = Math.max(0, u - 1);
      const shift =
        Math.sign(d) * (near * (narrow ? 34 : 20) + far * (narrow ? 20 : 15));
      const scale = 1 - near * (narrow ? 0.39 : 0.26) - far * 0.16;
      card.style.transform =
        "translateX(-50%) translate(" +
        shift +
        "vw," +
        (-near * 7 - far * 5) +
        "%) scale(" +
        scale +
        ")";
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
