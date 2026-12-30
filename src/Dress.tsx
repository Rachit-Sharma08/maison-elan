import { useEffect, useState, useRef } from "react";
import { ChevronDown, ArrowRight, ArrowLeft } from "lucide-react";
import { arrange, portrait } from "./salon";
import { visit, ids } from "./runway";
export default function Dress({
  looks,
  show,
  shop,
}: {
  looks: { id: number; name: string; src: string }[];
  show: (id: number) => void;
  shop: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, set] = useState(0);
  useEffect(() => arrange(ref.current!, set), []);
  const p = looks[ids[index]];
  const step = (delta: number) =>
    visit((index + delta + ids.length) % ids.length);
  return (
    <div className="salon">
      <div
        className="dress"
        ref={ref}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") step(1);
          if (e.key === "ArrowLeft") step(-1);
        }}
      >
        <div className="plinth" />
        {ids.map((id, i) => (
          <button
            key={id}
            className="portrait"
            aria-label={looks[id].name}
            onClick={() => (i === index ? show(id) : visit(i))}
          >
            <img
              alt=""
              src={looks[id].src}
              draggable={false}
              onLoad={(e) => portrait(e.currentTarget)}
            />
            <canvas hidden />
          </button>
        ))}
      </div>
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
            onClick={() => visit((index + ids.length - 1) % ids.length)}
          >
            <ArrowLeft />
          </button>
          <button onClick={() => show(p.id)}>{p.name}</button>
          <button
            aria-label="Next garment"
            onClick={() => visit((index + 1) % ids.length)}
          >
            <ArrowRight />
          </button>
        </div>
        <small>
          {index + 1} / {ids.length} · Swipe or scroll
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
