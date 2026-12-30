import { ids, motion, visit } from "./runway";

export function arrange(el: HTMLDivElement, select: (n: number) => void) {
  const block = el.parentElement!,
    section = block.parentElement!;
  const cards = Array.from(el.querySelectorAll("button"));
  let frame = 0,
    active = -1;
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
      const rise = travel * (1.7 + Math.cos(theta) * 1.2);
      const tilt = travel * Math.sin(theta) * 3.5;
      card.style.transform = `translate3d(calc(-50% + ${shift}vw),${-depth * 21 - rise}%,0) scale(${scale}) rotate(${tilt}deg)`;
      card.style.setProperty("--turn", -Math.sin(theta) * 26 + "deg");
      const fade = Math.min(1, 1 - (u - outer) / 0.6);
      card.style.opacity = String(fade * fade * (3 - 2 * fade));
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
