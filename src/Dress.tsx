import { useEffect, useRef, useState } from "react";
import { ArrowRight, Rotate3d, ChevronDown } from "lucide-react";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { motion } from "./runway";

const palette = [
  { label: "Garnet", hex: "#80172e", id: 2 },
  { label: "Champagne", hex: "#e8cfad", id: 6 },
  { label: "Onyx", hex: "#272328", id: 8 },
  { label: "Midnight", hex: "#24232a", id: 5 },
  { label: "Tobacco", hex: "#925335", id: 9 },
];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const curve = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));

// A rectangular silk panel with traveling ripples, twisting edges and a bowed centre.
function silk(color: string) {
  const geo = new T.PlaneGeometry(1, 1, 62, 38);
  const mat = new T.MeshPhysicalMaterial({
    color,
    side: T.DoubleSide,
    roughness: 0.34,
    metalness: 0.34,
    sheen: 0.64,
    sheenColor: new T.Color(color).multiplyScalar(1.3),
  });
  const obj = new T.Mesh(geo, mat);
  obj.frustumCulled = false;
  const pos = geo.attributes.position,
    uv = geo.attributes.uv;
  return {
    obj,
    wave(phase: number) {
      for (let i = 0; i < pos.count; i++) {
        const u = uv.getX(i) - 0.5,
          v = uv.getY(i) - 0.5;
        const a = u * 7 + phase,
          b = v * 8 + 1.35 * Math.cos(a) + phase;
        pos.setXYZ(
          i,
          1.72 * u + 0.14 * Math.sin(b + v),
          v * (1.1 + 0.27 * Math.sin(a)) +
            0.32 * Math.sin(a + v) +
            0.035 * Math.sin(2 * b),
          0.25 * Math.cos(b) +
            0.22 * Math.sin(a) +
            0.055 * Math.sin(2.1 * b + u * 3),
        );
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    },
  };
}
function createSalon(
  el: HTMLDivElement,
  onFail: () => void,
  onReady: () => void,
) {
  const gl = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  gl.setPixelRatio(Math.min(1.45, devicePixelRatio));
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.13;
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(36, 1, 0.1, 50);
  const pm = new T.PMREMGenerator(gl),
    room = new RoomEnvironment();
  const env = pm.fromScene(room, 0.04);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.55;
  room.dispose();
  pm.dispose();
  const key = new T.DirectionalLight(0xffebd0, 2),
    rim = new T.DirectionalLight(0xfff4e8, 3.1);
  key.position.set(-3, 5, 4);
  rim.position.set(2, 4, -3);
  scene.add(key, rim);
  const plinth = new T.Group();
  scene.add(plinth);
  const stone = new T.TextureLoader().load("./stone.webp", () => request());
  stone.colorSpace = T.SRGBColorSpace;
  const stoneMat = new T.MeshStandardMaterial({ map: stone, roughness: 0.36 });
  const metal = new T.MeshStandardMaterial({
    color: 0xdab06b,
    metalness: 0.86,
    roughness: 0.26,
  });
  for (const [r, y, h, m] of [
    [1.93, 0.045, 0.09, metal],
    [1.89, 0.135, 0.12, stoneMat],
    [1.9, 0.205, 0.02, metal],
    [1.91, 0.24, 0.05, stoneMat],
  ] as const) {
    const disc = new T.Mesh(new T.CylinderGeometry(r, r, h, 96), m);
    disc.position.y = y;
    plinth.add(disc);
  }
  const shade = new T.CanvasTexture(
    (() => {
      const c = document.createElement("canvas");
      c.width = c.height = 128;
      const ctx = c.getContext("2d")!,
        g = ctx.createRadialGradient(64, 64, 1, 64, 64, 64);
      g.addColorStop(0, "#31180899");
      g.addColorStop(1, "#31180800");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 128, 128);
      return c;
    })(),
  );
  function shadow(size: number, x: number, y: number) {
    const o = new T.Mesh(
      new T.PlaneGeometry(size, size * 0.74),
      new T.MeshBasicMaterial({
        map: shade,
        transparent: true,
        depthWrite: false,
      }),
    );
    o.rotation.x = -Math.PI / 2;
    o.position.set(x, y, 0);
    plinth.add(o);
    return o;
  }
  shadow(5.1, 0, -0.01);
  const a = shadow(1.65, -0.76, 0.27),
    b = shadow(1.4, 0.78, 0.27);
  const cloths = [
    "#e9d6b8",
    "#612335",
    "#c69461",
    "#24304a",
    "#f4e7d4",
    "#6e3728",
  ].map(silk);
  cloths.forEach((c) => scene.add(c.obj));
  let dress: T.Group | undefined, jacket: T.Group | undefined;
  let angle = 0,
    drag = false,
    x = 0,
    zoom = false,
    alive = true,
    raf = 0,
    choice = 0,
    coat = 3,
    ready = false;
  const reduced = !motion();
  let focus = -1;
  function request() {
    if (!raf && alive) raf = requestAnimationFrame(draw);
  }
  function draw() {
    raf = 0;
    const r = el.getBoundingClientRect();
    if (!dress || !jacket || ((r.bottom <= 0 || r.top >= innerHeight) && ready))
      return;
    const area = el.closest("section")!,
      block = el.parentElement!;
    const t = clamp(
      block.offsetTop / Math.max(1, area.offsetHeight - block.offsetHeight),
    );
    const progress =
      reduced && !document.body.hasAttribute("data-playing") ? 0 : t;
    const mobile = camera.aspect < 0.96;
    const unit = mobile ? Math.min(0.85, camera.aspect * 1.12) : 1;
    const fly =
      curve((progress - 0.14) / 0.32) - curve((progress - 0.67) / 0.29);
    const spin = progress * Math.PI * 2;
    const z = zoom ? 4.25 : 6.25;
    camera.position.set(0, 0.43, z);
    camera.lookAt(0, 0, 0);
    plinth.scale.setScalar(unit);
    plinth.position.y = mobile ? -0.93 : -1.41;
    const base = plinth.position.y + unit * 0.3;
    const size = unit * (1 - 0.47 * fly);
    dress.scale.setScalar(0.76 * size);
    jacket.scale.setScalar(0.94 * size);
    const left = -unit * (0.73 + 3.7 * fly),
      right = unit * (0.8 + 3.7 * fly);
    dress.position.set(
      focus === 0 ? 0 : left,
      base + 1.37 * unit + 0.36 * fly,
      0,
    );
    jacket.position.set(
      focus === 1 ? 0 : right,
      base + 1.53 * unit + 0.28 * fly,
      0,
    );
    dress.visible = focus !== 1;
    jacket.visible = focus !== 0;
    a.visible = dress.visible;
    b.visible = jacket.visible;
    a.position.x = focus === 0 ? 0 : -0.76;
    b.position.x = focus === 1 ? 0 : 0.78;
    dress.rotation.y = 0.13 + angle + spin;
    jacket.rotation.y = -0.28 + angle - spin;
    plinth.rotation.y = 0.025 * Math.sin(spin);
    block.style.setProperty("--reveal", String(1 - curve((fly - 0.05) / 0.76)));
    const span = 2 * camera.aspect;
    cloths.forEach(({ obj, wave }, i) => {
      const u = clamp((progress - 0.12 - i * 0.026) / 0.72);
      obj.visible = u > 0 && u < 1;
      if (!obj.visible) return;
      const side = i % 2 ? 1 : -1;
      const phase = i * 3 + u * 7;
      const radius = span + 2.1;
      obj.position.set(
        side * (2 * u - 1) * radius + 0.38 * Math.sin(i * 4),
        0.65 * Math.cos(i * 2.4 + u * 3) + 0.09,
        1.04 + 0.29 * Math.sin(phase) + 0.14 * (i % 3),
      );
      obj.rotation.set(
        0.25 * Math.sin(phase),
        0.43 * Math.cos(phase),
        i * 1.4 + u * 2,
      );
      obj.scale.setScalar((mobile ? 0.47 : 0.9) * (0.64 + (i % 3) * 0.19));
      wave(phase);
    });
    gl.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
  }
  function tint() {
    const color = (model: T.Group | undefined, name: string, index: number) =>
      model?.traverse((o) => {
        if (o instanceof T.Mesh && o.material.name.startsWith(name))
          o.material.color.set(palette[index].hex);
      });
    color(dress, "Garnet", choice);
    color(jacket, "Wool", coat);
    request();
  }
  const loader = new GLTFLoader();
  Promise.all(
    ["garnet", "midnight"].map((n) => loader.loadAsync("./" + n + ".glb")),
  )
    .then(([g, j]) => {
      if (!alive) return;
      dress = g.scene;
      jacket = j.scene;
      scene.add(dress, jacket);
      tint();
    })
    .catch(onFail);
  el.append(gl.domElement);
  const resize = new ResizeObserver(() => {
    camera.aspect = el.clientWidth / el.clientHeight;
    camera.updateProjectionMatrix();
    gl.setSize(el.clientWidth, el.clientHeight);
    request();
  });
  resize.observe(el);
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    drag = true;
    x = e.clientX;
  };
  el.onpointermove = (e) => {
    if (drag) {
      angle += (e.clientX - x) * 0.014;
      x = e.clientX;
      request();
    }
  };
  el.onlostpointercapture = () => (drag = false);
  el.ondblclick = () => {
    zoom = !zoom;
    request();
  };
  el.onkeydown = (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      angle += e.key === "ArrowLeft" ? -0.28 : 0.28;
      request();
    }
  };
  window.addEventListener("scroll", request);
  return {
    choose(index: number) {
      if (index === -1) {
        choice = 0;
        coat = 3;
      }
      focus = index === -1 ? -1 : index < 3 ? 0 : 1;
      if (index >= 0 && index < 3) choice = index;
      if (index >= 3) coat = index;
      zoom = false;
      angle = 0;
      tint();
    },
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      resize.disconnect();
      window.removeEventListener("scroll", request);
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      env.dispose();
      stone.dispose();
      shade.dispose();
      gl.dispose();
      gl.domElement.remove();
    },
  };
}
export default function Dress({
  show,
  playing,
  shop,
}: {
  playing: boolean;
  show: (id: number) => void;
  shop: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null),
    studio = useRef<ReturnType<typeof createSalon> | null>(null);
  const [error, fail] = useState(false),
    [loaded, ready] = useState(false),
    [selected, select] = useState(-1);
  useEffect(() => {
    const parent = ref.current!.closest("section")!;
    const watcher = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          watcher.disconnect();
          try {
            studio.current = createSalon(
              ref.current!,
              () => fail(true),
              () => ready(true),
            );
          } catch {
            fail(true);
          }
        }
      },
      { rootMargin: "1150px" },
    );
    watcher.observe(parent);
    return () => {
      watcher.disconnect();
      studio.current?.dispose();
    };
  }, []);
  useEffect(() => {
    if (playing) {
      select(-1);
      studio.current?.choose(-1);
    }
  }, [playing]);
  function choose(i: number) {
    const index = selected === i ? -1 : i;
    select(index);
    studio.current?.choose(index);
    const el = ref.current!.closest("section")!;
    if (el.getBoundingClientRect().top < 0)
      el.scrollIntoView({ behavior: motion() ? "smooth" : "instant" });
  }
  return (
    <div className="salon">
      <div
        className="dress"
        tabIndex={0}
        ref={ref}
        aria-label="Drag or use left and right arrows to rotate the garments"
      />
      {!loaded && (
        <div className="backup">
          {error ? (
            <>
              <img src="./2.webp" alt="Garnet dress" />
              <img src="./5.webp" alt="Midnight suit" />
            </>
          ) : (
            <small>Opening the atelier…</small>
          )}
        </div>
      )}
      <div className="studioTitle">
        <small>Maison Élan &nbsp; / &nbsp; Atelier</small>
        <h2>{selected < 0 ? "The Salon" : palette[selected].label}</h2>
      </div>
      <div className="studioTools">
        {loaded && (
          <>
            <div className="tones">
              {palette.map((v, i) => (
                <button
                  key={v.id}
                  title={v.label}
                  aria-label={v.label}
                  aria-pressed={selected === i}
                  style={{ background: v.hex }}
                  onClick={() => choose(i)}
                />
              ))}
            </div>
            <small>
              <Rotate3d /> Drag to rotate · Double tap to zoom
            </small>
          </>
        )}
        <button
          className="link"
          onClick={() => (selected < 0 ? shop() : show(palette[selected].id))}
        >
          {selected < 0 ? "The collection" : "Shop the look"} <ArrowRight />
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
