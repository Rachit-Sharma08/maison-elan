import { useEffect, useState, useRef } from "react";
import { ChevronDown, ArrowRight, ArrowLeft } from "lucide-react";
import { createSalon, pieces } from "./salon";
import { visit } from "./runway";
export default function Dress({
  show,
  shop,
  playing,
}: {
  show: (id: number) => void;
  shop: () => void;
  playing: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, set] = useState(0),
    [status, state] = useState("waiting");
  const studio = useRef<ReturnType<typeof createSalon> | null>(null);
  useEffect(() => {
    const el = ref.current!;
    const observer = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        observer.disconnect();
        try {
          studio.current = createSalon(
            set,
            visit,
            el,
            () => state("error"),
            () => state("ready"),
          );
        } catch {
          state("error");
        }
      },
      { rootMargin: "1550px" },
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      studio.current?.dispose();
    };
  }, []);
  useEffect(() => {
    if (playing) studio.current?.reset();
  }, [playing]);
  useEffect(() => {
    if (status !== "error") return;
    const update = () => {
      const b = ref.current!.parentElement!;
      set(
        Math.round(
          ((pieces.length - 1) * b.offsetTop) /
            (b.parentElement!.offsetHeight - b.offsetHeight),
        ),
      );
    };
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, [status]);
  const p = pieces[index];
  return (
    <div className="salon">
      <div
        className="dress"
        ref={ref}
        tabIndex={0}
        aria-label="Drag or use arrow keys to rotate the garment"
      />
      {status !== "ready" && (
        <div className="backup">
          {status === "error" ? (
            <img src={"./" + p.id + ".webp"} alt={p.label} />
          ) : (
            <small>Opening the atelier…</small>
          )}
        </div>
      )}
      <div className="studioTitle">
        <small>Maison Élan / Atelier</small>
        <h2>The Salon</h2>
        <div className="salonTabs">
          {["Collection", "Women’s vintage", "Men’s vintage"].map(
            (label, i) => (
              <button
                key={label}
                aria-pressed={i === (index < 5 ? 0 : index < 8 ? 1 : 2)}
                onClick={() => visit([0, 5, 8][i])}
              >
                {label}
              </button>
            ),
          )}
        </div>
      </div>
      <div className="studioTools">
        <div className="piece">
          <button
            aria-label="Previous garment"
            onClick={() => visit((index + pieces.length - 1) % pieces.length)}
          >
            <ArrowLeft />
          </button>
          <button onClick={() => show(p.id)}>{p.label}</button>
          <button
            aria-label="Next garment"
            onClick={() => visit((index + 1) % pieces.length)}
          >
            <ArrowRight />
          </button>
        </div>
        <small>
          {index + 1} / {pieces.length}{" "}
          {status === "ready" && " · Drag to rotate · Double tap to zoom"}
        </small>
        <button className="link" onClick={() => show(p.id)}>
          Shop the look <ArrowRight />
        </button>
      </div>
      <button
        className="continue"
        aria-label="Continue to collection"
        onClick={shop}
      >
        <ChevronDown />
      </button>
    </div>
  );
}
