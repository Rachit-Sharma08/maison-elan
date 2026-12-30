import { ids, motion, visit } from "./runway";

export function arrange(el: HTMLDivElement, select: (n: number) => void) {
  const block = el.parentElement!,
    section = block.parentElement!;
  const cards = Array.from(el.querySelectorAll("button"));
  const deck = el.querySelector<HTMLElement>(".plinth")!;
  let flight: ReturnType<typeof import("./silk").silks> | undefined;
  let disposed = false;
  const preload = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      preload.disconnect();
      import("./silk")
        .then(({ silks }) => {
          if (disposed) return;
          flight = silks(el);
          schedule();
        })
        .catch(() => {
          /* The CSS garment choreography also works without WebGL. */
        });
    },
    { rootMargin: "1600px" },
  );
  preload.observe(el);
  const clamp = (v: number) => Math.max(0, Math.min(1, v));
  const ease = (v: number) => clamp(v) ** 2 * (3 - 2 * clamp(v));
  let frame = 0,
    active = -1;
  let started = -Infinity,
    direction = 1;
  let current = 0,
    previousTime = 0;
  function paint(now = performance.now()) {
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
    const playing = document.body.hasAttribute("data-playing");
    const animate = motion() || playing;
    // Ease through each centre without a dead zone. Use elapsed time so
    // mouse notches and trackpad input settle consistently across refresh rates.
    const target = animate
      ? pos - 0.085 * Math.sin(pos * 2 * Math.PI)
      : Math.round(pos);
    const dt = previousTime ? Math.min(50, now - previousTime) : 16;
    previousTime = now;
    if (
      !animate ||
      active < 0 ||
      (pos === 0 && scrollY < section.offsetTop - innerHeight)
    )
      current = target;
    const delta = target - current;
    if (Math.abs(delta) > 0.0004) {
      current += delta * (1 - Math.exp(-dt / (playing ? 56 : 85)));
      schedule();
    } else {
      current = target;
      previousTime = 0;
    }
    const t = current;
    const travel = animate ? Math.sin(Math.PI * t) ** 2 : 0;
    const next = Math.round(t);
    if (active !== next) {
      // Trigger once per selection, in either direction. A paused scroll
      // cannot leave a half-finished fabric frame over the product.
      if (
        animate &&
        active >= 0 &&
        block.getBoundingClientRect().bottom > 0 &&
        block.getBoundingClientRect().top < innerHeight
      ) {
        started = now;
        direction = Math.sign(next - active);
      }
      active = next;
      select(next);
    }
    const narrow = innerWidth < 720 || el.clientWidth / el.clientHeight < 1.15;
    const w = el.clientWidth,
      h = el.clientHeight;
    const exit = animate
      ? clamp(
          (scrollY +
            document.querySelector("header")!.offsetHeight -
            section.offsetTop -
            section.offsetHeight +
            h) /
            h,
        )
      : 0;
    const intro = animate ? 1 - ease((t - 1.6) / 0.63) : 0;
    const elapsed = now - started;
    const running = animate && elapsed >= 0 && elapsed < 640 && exit === 0;
    if (running) schedule();
    flight?.draw(running ? 0.08 + (0.92 * elapsed) / 640 : 0, w, h, direction);
    deck.style.transform =
      "scaleX(" +
      (1 - 0.38 * intro - 0.42 * exit) +
      ") scaleY(" +
      (1 - 0.27 * intro) +
      ")";
    block.style.setProperty("--reveal", String(1 - ease(exit * 3)));
    cards.forEach((card, i) => {
      if (animate && t < 1.65 && i < 2) {
        const departure = ease((t - 0.25) / 1.34);
        const drift = ease(t / 1.02);
        const start = narrow ? (i ? 22 : -19) : i ? 16 : -6;
        const x =
          start -
          (i ? start : 12) * drift -
          (i ? 72 * ease((t - 1.1) / 0.62) : 64 * departure ** 2);
        const y = (i ? -9 : 0) - Math.sin(departure * Math.PI) * 7;
        card.hidden = false;
        card.style.transform = `translate3d(calc(-50% + ${x}vw), ${y}%,0) rotate(${-departure * 11}deg) scale(${(i ? 0.89 : 1.06) + 0.22 * departure})`;
        card.style.setProperty("--turn", -12 - 23 * departure + "deg");
        card.style.opacity = String(1 - ease((t - 1.29) / 0.36));
        card.style.zIndex = String(35 + i);
        card.tabIndex = i === next ? 0 : -1;
        return;
      }
      const d = ((i - t + ids.length * 1.5) % ids.length) - ids.length / 2;
      const u = Math.abs(d),
        outer = narrow ? 1 : 2;
      card.hidden = u >= outer + 0.6 || (animate && t <= 1.16);
      if (card.hidden) return;
      // Project a circular rail onto the marble stage.
      const theta = (d * Math.PI * 2) / ids.length;
      const shift = Math.sin(theta) * (narrow ? 63 : 41);
      const depth = (1 - Math.cos(theta)) * (narrow ? 2.2 : 1);
      const entrance = animate
        ? ease((t - 1.16 - 0.12 * Math.min(2, Math.abs(i - 2))) / 0.59)
        : 1;
      const leave = ease(exit * 2.85);
      const scale =
        (0.33 + 0.67 * entrance + 0.25 * leave) / (1 + 1.65 * depth);
      const rise = travel * (1.7 + Math.cos(theta) * 1.2);
      const tilt = travel * Math.sin(theta) * 3.5;
      card.style.transform = `translate3d(calc(-50% + ${shift * entrance - 115 * leave}vw),${-depth * 21 - rise}%,0) scale(${scale}) rotate(${tilt}deg)`;
      card.style.setProperty("--turn", -Math.sin(theta) * 26 + "deg");
      const fade = Math.min(1, 1 - (u - outer) / 0.6);
      card.style.opacity = String(
        entrance * (1 - leave) * fade * fade * (3 - 2 * fade),
      );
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
    disposed = true;
    preload.disconnect();
    flight?.dispose();
    cancelAnimationFrame(frame);
    el.removeEventListener("click", guard, true);
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", schedule);
  };
}
