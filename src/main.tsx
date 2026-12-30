import { runway as activate, step, visit, ids } from "./runway";
import { useEffect, useRef, useState, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
  Play,
  Pause,
  Heart,
  Search,
  ShoppingBag,
  ArrowLeft,
  ArrowRight,
  ArrowDown,
  X,
  Menu,
  Plus,
  Minus,
  Check,
} from "lucide-react";
import "@fontsource/bodoni-moda/latin-400.css";
import "@fontsource/bodoni-moda/latin-400-italic.css";
import "@fontsource/manrope/latin-500.css";
import "./style.css";
const Dress = lazy(() => import("./Dress"));
const looks = [
  [
    "The Belted Trench",
    "Camel",
    "Cotton gabardine",
    "A storm flap, wide lapels and an extra-long tie belt give this coat its sweeping shape.",
  ],
  [
    "Riviera Suit",
    "Ivory",
    "Washed linen",
    "An open lapel and soft shoulders pair with a loose, pleated trouser.",
  ],
  [
    "Garnet Dress",
    "Oxblood",
    "Silk satin",
    "Cut on the bias with a gathered waist, a single shoulder and an asymmetric hem.",
  ],
  [
    "Aviator Jacket",
    "Espresso",
    "Lambskin",
    "A supple zip jacket with an easy collar and a gathered waist.",
  ],
  [
    "Sculpted Suit",
    "Stone",
    "Wool twill",
    "A double-breasted jacket with strong shoulders and a long straight trouser.",
  ],
  [
    "Midnight Suit",
    "Black",
    "Merino wool",
    "Sharp notch lapels frame a close-cut jacket with a tapered trouser.",
  ],
  [
    "Lumière Slip",
    "Champagne",
    "Silk charmeuse",
    "A clean bateau neckline opens into a fluid column of satin that skims the floor.",
  ],
  [
    "Marine Trench",
    "Navy",
    "Waxed cotton",
    "A double row of dark buttons, shoulder tabs and a buckled belt shape this storm coat.",
  ],
  [
    "Nocturne Gown",
    "Onyx",
    "Silk crêpe",
    "Diagonal draping falls from one shoulder to a split hem, finished with a soft gather at the hip.",
  ],
  [
    "Sienna Blazer",
    "Tobacco",
    "Brushed wool",
    "A lightly structured jacket cut with broad lapels and deep patch pockets.",
  ],
  [
    "Lagoon Gown",
    "Petrol",
    "Silk satin",
    "A gold belt defines the waist of this strapless evening gown.",
  ],
  ["Ivoire Knit", "Cream", "Cashmere", "A soft roll neck with ribbed edges."],
  ["Sienna Midi", "Copper", "Silk", "A fluid midi with sculptural sleeves."],
  [
    "Banarasi Sari",
    "Crimson",
    "Brocade silk",
    "Golden floral motifs trace the drape of a rich red pallu.",
  ],
  [
    "Noor Anarkali",
    "Ivory",
    "Embroidered silk",
    "A sheer dupatta frames the embroidered bodice and flared hem.",
  ],
  [
    "Gulzar Lehenga",
    "Emerald",
    "Silk and organza",
    "Gold botanicals run through the skirt and along the sheer dupatta.",
  ],
  [
    "Meher Salwar Kameez",
    "Dusty rose",
    "Silk blend",
    "A tonal dupatta softens the long side slits of the embroidered kurta.",
  ],
  [
    "Rose Shirt",
    "Blush",
    "Silk satin",
    "A vintage point collar and long sleeves with narrow cuffs.",
  ],
  [
    "Olive Trousers",
    "Olive",
    "Cotton twill",
    "Vintage high-waisted trousers with a relaxed leg.",
  ],
  [
    "Oxblood Jacket",
    "Burgundy",
    "Leather",
    "A cropped vintage jacket finished with a brass zip.",
  ],
  [
    "Caramel Shirt",
    "Caramel",
    "Linen",
    "A vintage camp collar with easy short sleeves.",
  ],
  [
    "Espresso Trousers",
    "Espresso",
    "Wool twill",
    "Vintage pleated trousers with a pressed crease.",
  ],
  [
    "Navy Bomber",
    "Navy",
    "Cotton sateen",
    "A vintage zip jacket with gathered cuffs and a fitted hem.",
  ],
].map(([name, color, fabric, desc], id) => ({
  id,
  name,
  color,
  fabric,
  desc,
  price: [
    24900, 32900, 28900, 36500, 31500, 34800, 26800, 29800, 35200, 28500, 35900,
    15800, 23800, 41900, 32500, 49000, 21800, 11500, 12600, 31800, 9800, 15300,
    26200,
  ][id],
  gender: (id < 13 ? id % 2 : id >= 20) ? "Men" : "Women",
  src: "./" + id + ".webp",
}));
const lineup = [0, 1, 13, 14, 15, 16, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(
  (i) => looks[i],
);
const money = (n: number) => "₹" + n.toLocaleString("en-IN");
type Item = { id: number; size: string; qty: number };
function stored<T>(key: string, init: T) {
  const [v, set] = useState<T>(
    () => JSON.parse(localStorage.getItem(key) ?? "null") ?? init,
  );
  useEffect(() => localStorage.setItem(key, JSON.stringify(v)), [v]);
  return [v, set] as const;
}
const num = (i: number) => String(i + 1).padStart(2, "0");
const smooth = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
function App() {
  const [current, set] = useState(0),
    [filter, filterBy] = useState("All"),
    [panel, open] = useState(""),
    [product, view] = useState(0),
    [size, pick] = useState(""),
    [q, query] = useState("");
  const [saved, save] = stored<number[]>("elan.saved", []),
    [bag, pack] = stored<Item[]>("elan.bag", []);
  const runway = useRef<HTMLElement>(null),
    dialog = useRef<HTMLDialogElement>(null),
    swipe = useRef([0, 0]);
  const p = looks[product],
    total = bag.reduce((s, b) => s + b.qty * looks[b.id].price, 0);
  function go(i: number) {
    window.scrollTo({
      top: ((i + lineup.length) % lineup.length) * step(),
      behavior: smooth(),
    });
  }
  function jump(id: string, f = "All") {
    open("");
    filterBy(f);
    requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: smooth() }),
    );
  }
  function detail(i: number) {
    view(i);
    pick("");
    open("Look");
  }
  function toggle(i: number) {
    save(saved.includes(i) ? saved.filter((x) => x !== i) : [...saved, i]);
  }
  function heart(i: number) {
    return (
      <button
        className="heart"
        aria-label={saved.includes(i) ? "Unsave look" : "Save look"}
        onClick={() => toggle(i)}
      >
        <Heart fill={saved.includes(i) ? "currentColor" : "none"} />
      </button>
    );
  }
  function quantity(i: number, d: number) {
    pack(
      bag
        .map((b, j) => (i === j ? { ...b, qty: b.qty + d } : b))
        .filter((b) => b.qty > 0),
    );
  }
  function add() {
    let i = bag.findIndex((b) => b.id === product && b.size === size);
    if (i < 0) pack([...bag, { id: product, size, qty: 1 }]);
    else quantity(i, 1);
    open("Shopping bag");
  }
  useEffect(() => activate(runway.current!, set), []);
  useEffect(() => {
    const d = dialog.current!;
    if (panel) {
      d.showModal();
      d.scrollTop = 0;
    } else d.close();
    document.body.style.overflow = panel ? "hidden" : "";
  }, [panel]);
  const list = (items: typeof looks) => (
    <div className="grid">
      {items.map((l) => (
        <article key={l.id}>
          <button className="card" onClick={() => detail(l.id)}>
            <div>
              <img loading="lazy" src={l.src} alt={l.color + " " + l.fabric} />
            </div>
            <span>{l.name}</span>
            <small>{money(l.price)}</small>
          </button>
          {heart(l.id)}
        </article>
      ))}
    </div>
  );
  const results = looks.filter((l) =>
    panel === "Wishlist"
      ? saved.includes(l.id)
      : q.trim().toLowerCase() === "men"
        ? l.gender === "Men"
        : [
            l.name,
            l.gender,
            l.color,
            l.fabric,
            l.id >= 17
              ? "vintage"
              : l.id >= 13
                ? l.id === 13
                  ? "indian wear saree"
                  : "indian wear"
                : "",
          ]
            .join(" ")
            .toLowerCase()
            .includes(q.toLowerCase().trim()),
  );
  const [playing, play] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const body = document.body;
    body.dataset.playing = "true";
    filterBy("All");
    const stop = () => play(false);
    const ctrl = new AbortController();
    for (const event of ["wheel", "pointerdown", "keydown", "touchstart"])
      window.addEventListener(event, stop, {
        capture: true,
        passive: true,
        signal: ctrl.signal,
      });
    const start = performance.now();
    const ease = (n: number) => {
      n = Math.min(1, Math.max(0, n));
      return n * n * (3 - 2 * n);
    };
    let frame = 0;
    function run(now: number) {
      const t = (now - start) / 1000;
      const a = document.getElementById("atelier")!,
        h = document.querySelector("header")!.offsetHeight;
      const end = (lineup.length - 1) * step(),
        entry = a.offsetTop - h,
        exit =
          a.offsetTop +
          a.offsetHeight -
          (document.querySelector<HTMLElement>(".salon")?.offsetHeight ??
            innerHeight - h) -
          h;
      let y = 0;
      if (t < 17) {
        const phase = t;
        y = Math.min(
          end,
          (Math.floor(phase) + ease(((phase % 1) - 0.33) / 0.67)) * step(),
        );
      } else if (t < 19) y = end + (entry - end) * ease((t - 17) / 2);
      else if (t < 31) y = entry + ((exit - entry) * (t - 19)) / 12;
      else
        y =
          exit +
          (document.getElementById("collection")!.offsetTop - h - exit) *
            ease((t - 31) / 2);
      window.scrollTo({ top: y, behavior: "instant" });
      if (t < 33) frame = requestAnimationFrame(run);
      else stop();
    }
    frame = requestAnimationFrame(run);
    return () => {
      ctrl.abort();
      cancelAnimationFrame(frame);
      delete body.dataset.playing;
    };
  }, [playing]);
  const active = lineup[current];
  return (
    <>
      <header>
        {playing && (
          <button
            className="pause"
            aria-label="Stop runway"
            onClick={() => play(false)}
          >
            <Pause />
          </button>
        )}
        <nav>
          <button aria-label="Menu" onClick={() => open("Menu")}>
            <Menu />
          </button>
          {["Women", "Men", "Atelier"].map((x) => (
            <button
              key={x}
              onClick={() =>
                x === "Atelier" ? jump("atelier") : jump("collection", x)
              }
            >
              {x}
            </button>
          ))}
        </nav>
        <button className="logo" onClick={() => go(0)}>
          MAISON ÉLAN
        </button>
        <nav>
          <button
            aria-label="Search"
            onClick={() => {
              query("");
              open("Search");
            }}
          >
            <Search />
          </button>
          <button aria-label="Wishlist" onClick={() => open("Wishlist")}>
            <Heart fill={saved.length ? "currentColor" : "none"} />
          </button>
          <button
            aria-label="Shopping bag"
            onClick={() => open("Shopping bag")}
          >
            <ShoppingBag /> ({bag.reduce((s, b) => s + b.qty, 0)})
          </button>
        </nav>
      </header>
      <main>
        <section id="runway" ref={runway}>
          <div
            className="stage"
            onTouchStart={(e) =>
              (swipe.current = [e.touches[0].clientX, e.touches[0].clientY])
            }
            onTouchEnd={(e) => {
              let dx = swipe.current[0] - e.changedTouches[0].clientX;
              if (
                Math.abs(dx) > 45 &&
                Math.abs(dx) >
                  Math.abs(swipe.current[1] - e.changedTouches[0].clientY)
              )
                go(current + Math.sign(dx));
            }}
          >
            <div className="season">
              <button className="tour indian" onClick={() => go(2)}>
                Indian wear ↗
              </button>
              <button
                className="tour"
                onClick={() => {
                  open("");
                  play(true);
                }}
              >
                <Play size={14} />
                Play runway
              </button>
            </div>
            {lineup.map((l, index) => (
              <button
                className="figure"
                key={l.id}
                aria-label={"Look " + num(index) + " " + l.name}
                onClick={() => (index === current ? detail(l.id) : go(index))}
              >
                <img draggable={false} src={l.src} alt="" />
              </button>
            ))}
            <div className="caption" key={current} aria-live="polite">
              <small>
                Look {num(current)} &nbsp; / &nbsp; {active.gender}
              </small>
              <h1>{active.name}</h1>
              <button className="link" onClick={() => detail(active.id)}>
                Shop the look <ArrowRight />
              </button>
            </div>
            <button className="scroll" onClick={() => jump("atelier")}>
              <ArrowDown /> <small>Explore atelier</small>
            </button>
            <div className="controls">
              <button
                aria-label="Previous look"
                onClick={() => go(current - 1)}
              >
                <ArrowLeft />
              </button>
              <div className="count">
                {num(current)}{" "}
                <i>
                  <b
                    style={{
                      width: ((current + 1) / lineup.length) * 100 + "%",
                    }}
                  />
                </i>{" "}
                {lineup.length}
              </div>
              <button aria-label="Next look" onClick={() => go(current + 1)}>
                <ArrowRight />
              </button>
            </div>
          </div>
        </section>
        <section id="atelier">
          <Suspense fallback={<small>Opening studio...</small>}>
            <Dress
              playing={playing}
              show={detail}
              shop={() => jump("collection")}
            />
          </Suspense>
        </section>
        <section id="collection">
          <small>Fall tailoring &nbsp; / &nbsp; AW 26</small>
          <h2>The Collection</h2>
          <div className="filters">
            {["All", "Women", "Men", "Indian wear", "Vintage"].map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                onClick={() => filterBy(f)}
              >
                {f}
              </button>
            ))}
          </div>
          {list(
            looks.filter(
              (l) =>
                filter === "All" ||
                l.gender === filter ||
                (filter === "Indian wear" && l.id >= 13 && l.id <= 16) ||
                (filter === "Vintage" && l.id >= 17),
            ),
          )}
        </section>
        <section className="campaign">
          <small>Maison Élan &nbsp; / &nbsp; Campaign 26</small>
          <h2>
            In the
            <br />
            <em>late light</em>
          </h2>
          <nav className="edits">
            <button
              className="link"
              onClick={() => jump("collection", "Women")}
            >
              Shop women <ArrowRight />
            </button>
            <button className="link" onClick={() => jump("collection", "Men")}>
              Shop men <ArrowRight />
            </button>
          </nav>
        </section>
      </main>
      <footer>
        <span className="logo">MAISON ÉLAN</span>
        <button onClick={() => open("Size guide")}>Size guide</button>
        <button onClick={() => open("About")}>The house</button>
        <button onClick={() => go(0)}>Back to runway ↑</button>
        <small>© 2026</small>
      </footer>
      <dialog
        ref={dialog}
        onCancel={() => open("")}
        onClick={(e) => {
          if (e.clientX < e.currentTarget.getBoundingClientRect().left)
            open("");
        }}
      >
        <div className="top">
          <small>{panel}</small>
          <button aria-label="Close" onClick={() => open("")}>
            <X />
          </button>
        </div>
        {panel === "Menu" && (
          <div className="menu">
            {["Runway", "Collection", "Women", "Men", "Atelier"].map((k) => (
              <button
                key={k}
                onClick={() =>
                  ["Women", "Men"].includes(k)
                    ? jump("collection", k)
                    : jump(k.toLowerCase())
                }
              >
                {k}
              </button>
            ))}
          </div>
        )}
        {panel === "Look" && (
          <>
            <div className="photo">
              <img src={p.src} alt={p.name} />
              {heart(product)}
            </div>
            <h3>{p.name}</h3>
            {money(p.price)}
            <p>
              {p.fabric} · {p.color}
            </p>
            <p>{p.desc}</p>
            <div className="sizes">
              {["XS", "S", "M", "L", "XL"].map((s) => (
                <button
                  key={s}
                  aria-pressed={s === size}
                  onClick={() => pick(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <details>
              <summary>Size guide</summary>
              <p>
                XS to XL · Chest circumference in cm
                <br />
                84 / 90 / 96 / 102 / 108
              </p>
            </details>
            <button className="buy" disabled={!size} onClick={add}>
              {size ? "Add to bag" : "Select a size"}
            </button>
            {ids.includes(product) && (
              <button
                className="link"
                onClick={() => {
                  open("");
                  requestAnimationFrame(() => visit(ids.indexOf(product)));
                }}
              >
                Enter the 3D atelier <ArrowRight />
              </button>
            )}
          </>
        )}
        {panel === "Search" && (
          <input
            autoFocus
            placeholder="Search by look, colour or fabric"
            value={q}
            onChange={(e) => query(e.target.value)}
          />
        )}
        {["Search", "Wishlist"].includes(panel) &&
          (results.length ? (
            list(results)
          ) : (
            <p>
              {panel === "Search"
                ? "No matching looks."
                : "Tap a heart to save a look."}
            </p>
          ))}
        {["Shopping bag", "Checkout"].includes(panel) &&
          (bag.length ? (
            <>
              {bag.map((b, i) => (
                <div className="row" key={i}>
                  <img src={looks[b.id].src} alt="" />
                  <div>
                    {looks[b.id].name}
                    <p>
                      Size {b.size} · {money(looks[b.id].price * b.qty)}
                    </p>
                    <nav>
                      <button
                        aria-label="Remove one"
                        onClick={() => quantity(i, -1)}
                      >
                        <Minus />
                      </button>
                      {b.qty}
                      <button
                        aria-label="Add one"
                        onClick={() => quantity(i, 1)}
                      >
                        <Plus />
                      </button>
                    </nav>
                  </div>
                </div>
              ))}
              <h3>Total {money(total)}</h3>
              {panel === "Checkout" ? (
                <>
                  <p>Demo checkout. No payment or delivery will be made.</p>
                  <button
                    className="buy"
                    onClick={() => {
                      pack([]);
                      open("Confirmed");
                    }}
                  >
                    Place demo order
                  </button>
                </>
              ) : (
                <button className="buy" onClick={() => open("Checkout")}>
                  Checkout
                </button>
              )}
            </>
          ) : (
            <>
              <p>Your bag is empty.</p>
              <button className="link" onClick={() => jump("collection")}>
                Explore collection <ArrowRight />
              </button>
            </>
          ))}
        {panel === "Confirmed" && (
          <>
            <Check />
            <h3>Demo order complete</h3>
            <p>No payment was taken.</p>
          </>
        )}
        {panel === "About" && (
          <>
            <h3>Maison Élan</h3>
            <p>
              A digital fashion study in movement, tailoring and light. Explore
              twenty-three looks and eleven interactive garment studies.
            </p>
          </>
        )}
        {panel === "Size guide" && (
          <>
            <h3>Size guide</h3>
            {["XS", "S", "M", "L", "XL"].map((s, i) => (
              <p key={s}>
                {s} · {84 + i * 6} cm chest
              </p>
            ))}
          </>
        )}
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
