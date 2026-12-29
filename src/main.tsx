import { useEffect, useRef, useState, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import {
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
].map(([name, color, fabric, desc], id) => ({
  id,
  name,
  color,
  fabric,
  desc,
  price: [24900, 32900, 28900, 36500, 31500, 34800][id],
  gender: id % 2 ? "Men" : "Women",
  src: "./" + id + ".webp",
}));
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
    swipe = useRef(0);
  const p = looks[product],
    total = bag.reduce((s, b) => s + b.qty * looks[b.id].price, 0);
  function go(i: number) {
    window.scrollTo({
      top: (((i + 6) % 6) * (runway.current!.offsetHeight - innerHeight)) / 5,
      behavior: smooth(),
    });
  }
  function jump(id: string, f = "All") {
    open("");
    filterBy(f);
    document.getElementById(id)?.scrollIntoView({ behavior: smooth() });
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
  useEffect(() => {
    const el = runway.current!;
    function update() {
      const t = Math.min(
        5,
        Math.max(0, (5 * scrollY) / (el.offsetHeight - innerHeight)),
      );
      const n = Math.round(t);
      set(n);
      const v = matchMedia("(prefers-reduced-motion: reduce)").matches ? n : t;
      el.querySelectorAll<HTMLElement>(".figure").forEach((a, i) => {
        const d = ((i - v + 9) % 6) - 3,
          u = Math.abs(d),
          small = innerWidth < 720;
        const s =
          1 -
          (small ? 0.61 : 0.51) * Math.min(1, u) -
          0.175 * Math.max(0, u - 1);
        const shift =
          Math.sign(d) *
          (Math.min(1, u) * (small ? 39 : 24) +
            Math.max(0, u - 1) * (small ? 26 : 14));
        a.style.transform =
          "translate(-50%,-50%) translateX(" + shift + "vw) scale(" + s + ")";
        a.style.opacity = String(Math.max(0, 1 - Math.max(0, u - 2)));
        a.style.zIndex = String(Math.round(30 - u * 10));
        a.style.pointerEvents = u > 2.5 ? "none" : "auto";
      });
    }
    function key(e: KeyboardEvent) {
      if (dialog.current?.open || scrollY > el.offsetHeight - innerHeight + 10)
        return;
      const i = Math.round((scrollY * 5) / (el.offsetHeight - innerHeight));
      if (e.key === "ArrowRight" || e.key === "ArrowLeft")
        go(i + (e.key === "ArrowLeft" ? -1 : 1));
    }
    update();
    window.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      window.removeEventListener("keydown", key);
    };
  }, []);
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
      : [l.name, l.gender, l.color, l.fabric]
          .join(" ")
          .toLowerCase()
          .includes(q.toLowerCase().trim()),
  );
  const active = looks[current];
  return (
    <>
      <header>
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
            onTouchStart={(e) => (swipe.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              let dx = swipe.current - e.changedTouches[0].clientX;
              if (Math.abs(dx) > 55) go(current + Math.sign(dx));
            }}
          >
            <div className="season">
              <small>Autumn / Winter 26</small>
              <small>Ready-to-wear</small>
            </div>
            {looks.map((l) => (
              <button
                className="figure"
                key={l.id}
                aria-label={"Look " + num(l.id) + " " + l.name}
                onClick={() => (l.id === current ? detail(l.id) : go(l.id))}
              >
                <img draggable={false} src={l.src} alt="" />
              </button>
            ))}
            <div className="caption" key={current}>
              <small>
                Look {num(current)} &nbsp; / &nbsp; {active.gender}
              </small>
              <h1>{active.name}</h1>
              <button className="link" onClick={() => detail(current)}>
                Shop the look <ArrowRight />
              </button>
            </div>
            <button className="scroll" onClick={() => jump("collection")}>
              <ArrowDown /> <small>Collection</small>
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
                  <b style={{ width: ((current + 1) / 6) * 100 + "%" }} />
                </i>{" "}
                06
              </div>
              <button aria-label="Next look" onClick={() => go(current + 1)}>
                <ArrowRight />
              </button>
            </div>
          </div>
        </section>
        <section id="collection">
          <small>Fall tailoring &nbsp; / &nbsp; AW 26</small>
          <h2>The Collection</h2>
          <div className="filters">
            {["All", "Women", "Men"].map((f) => (
              <button
                key={f}
                aria-pressed={filter === f}
                onClick={() => filterBy(f)}
              >
                {f}
              </button>
            ))}
          </div>
          {list(looks.filter((l) => filter === "All" || l.gender === filter))}
        </section>
        <section id="atelier">
          <div>
            <small>Atelier &nbsp; / &nbsp; Study 01</small>
            <h2>
              Garnet
              <br />
              <em>in motion</em>
            </h2>
            <p>
              Follow the folds of a silk silhouette, from the gilded waist to
              the sweep of the hem.
            </p>
            <button className="link" onClick={() => detail(2)}>
              Shop the dress <ArrowRight />
            </button>
          </div>
          <Suspense fallback={<small>Opening studio…</small>}>
            <Dress />
          </Suspense>
        </section>
        <section className="campaign">
          <small>Maison Élan &nbsp; / &nbsp; Campaign 26</small>
          <h2>
            In the
            <br />
            <em>late light</em>
          </h2>
          <button className="link" onClick={() => go(0)}>
            Return to runway <ArrowRight />
          </button>
        </section>
      </main>
      <footer>
        <span className="logo">MAISON ÉLAN</span>
        <button onClick={() => open("Size guide")}>Size guide</button>
        <button onClick={() => open("About")}>The house</button>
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
            {product === 2 && (
              <button className="link" onClick={() => jump("atelier")}>
                View 3D study <ArrowRight />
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
              six looks and an interactive sculpture in silk.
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
