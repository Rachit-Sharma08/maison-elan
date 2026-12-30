import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { motion } from "./runway";

export const pieces = [
  {
    label: "Garnet Dress",
    file: "garnet",
    hex: "#80172e",
    id: 2,
    height: 2.52,
  },
  {
    label: "Midnight Suit",
    file: "midnight",
    hex: "#29252a",
    id: 5,
    height: 1.98,
  },
  {
    label: "Lagoon Gown",
    file: "lagoon",
    hex: "#05505c",
    id: 10,
    height: 2.52,
  },
  {
    label: "Ivoire Knit",
    file: "ivoire",
    hex: "#eadcc6",
    id: 11,
    height: 1.88,
  },
  {
    label: "Sienna Midi",
    file: "sienna",
    hex: "#a34b25",
    id: 12,
    height: 2.33,
  },
  { label: "Rose Shirt", file: "rose", id: 17, height: 1.86 },
  { label: "Olive Trousers", file: "olive", id: 18, height: 2.22 },
  { label: "Oxblood Jacket", file: "oxblood", id: 19, height: 1.72 },
  { label: "Caramel Shirt", file: "caramel", id: 20, height: 1.83 },
  { label: "Espresso Trousers", file: "espresso", id: 21, height: 2.22 },
  { label: "Navy Bomber", file: "navy", id: 22, height: 1.9 },
];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const curve = (x: number) => clamp(x) ** 2 * (3 - 2 * clamp(x));
const N = pieces.length;
// One continuous satin stole with two narrow woven selvedges. Its low front
// arc follows the rim, so the cloth never flies through the focal garment.
function train() {
  const columns = 152,
    rows = 16;
  const geo = new T.PlaneGeometry(1, 1, columns, rows);
  geo.clearGroups();
  const strip = columns * 6;
  geo.addGroup(0, strip, 1);
  geo.addGroup(strip, strip * (rows - 2), 0);
  geo.addGroup((rows - 1) * strip, strip, 1);
  const satin = new T.MeshStandardMaterial({
    color: 0xb57947,
    metalness: 0.44,
    roughness: 0.31,
    side: T.DoubleSide,
  });
  const trim = new T.MeshStandardMaterial({
    color: 0xffde98,
    metalness: 0.72,
    roughness: 0.21,
    side: T.DoubleSide,
  });
  const mesh = new T.Mesh(geo, [satin, trim]);
  mesh.frustumCulled = false;
  const p = geo.attributes.position;
  function update(
    phase: number,
    lift: number,
    radius: number,
    base: number,
    unit: number,
  ) {
    for (let j = 0; j <= columns; j++) {
      const u = j / columns,
        theta = (u - 0.5) * Math.PI * 1.39;
      const wing = Math.sin(Math.PI * u) ** 0.65;
      const roll = theta * 3 - phase;
      const turn = Math.sin(roll) * 0.59;
      const y =
        base +
        unit *
          (0.065 +
            (1 - Math.cos(theta)) * (0.24 + 0.64 * lift) +
            (0.04 + 0.15 * lift) * Math.sin(roll));
      for (let i = 0; i <= rows; i++) {
        const v = i / rows - 0.5;
        const width =
          wing * unit * (0.12 + 0.31 * lift + 0.18 * Math.abs(theta));
        const fold =
          0.055 * Math.sin(v * 14 + roll + Math.cos(theta * 3)) +
          0.022 * Math.sin(v * 25 + theta * 5 - phase);
        const r =
          radius * (0.995 + 0.022 * Math.sin(roll)) +
          width * (v * Math.sin(turn) + fold);
        p.setXYZ(
          j + i * (columns + 1),
          r * Math.sin(theta),
          y + width * (v * Math.cos(turn) + fold * 0.46),
          r * 0.68 * Math.cos(theta) - unit * 0.24,
        );
      }
    }
    p.needsUpdate = true;
    geo.computeVertexNormals();
  }
  return { mesh, update };
}

export function createSalon(
  change: (index: number) => void,
  choose: (index: number) => void,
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
  const key = new T.DirectionalLight(0xffebd0, 1.7),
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
  const shadows = pieces.map(() => shadow(1.6, 0, 0.27));
  const silk = train();
  scene.add(silk.mesh);
  const models: T.Group[] = [];
  let active = -1,
    angle = 0,
    drag = false,
    x = 0,
    travel = 0,
    zoom = false,
    alive = true,
    raf = 0,
    ready = false;
  const area = el.closest("section")!,
    block = el.parentElement!;
  function request() {
    if (!raf && alive) raf = requestAnimationFrame(draw);
  }
  function draw() {
    raf = 0;
    if (!alive || models.length !== N) return;
    const rect = el.getBoundingClientRect();
    if (ready && (rect.bottom <= 0 || rect.top >= innerHeight)) return;
    const scroll =
      clamp(
        block.offsetTop / Math.max(1, area.offsetHeight - block.offsetHeight),
      ) *
      (N - 1);
    const frac = scroll % 1;
    const moving = motion() || document.body.hasAttribute("data-playing");
    const shift = moving
      ? Math.floor(scroll) + curve((frac - 0.115) / 0.77)
      : Math.round(scroll);
    const index = Math.round(shift);
    const wave = Math.sin(Math.PI * (shift % 1)) ** 2;
    if (active !== index) {
      angle = 0;
      zoom = false;
      active = index;
      change(active);
    }
    const aspect = camera.aspect;
    const phone = aspect < 0.94;
    const unit = phone
      ? Math.min(0.76, aspect * 1.16)
      : Math.min(1, aspect * 0.71);
    const base = phone ? -1.4 * unit - 0.13 : -1.19 * unit - 0.015;
    const radius = (phone ? 2.02 : 3.12) * unit;
    camera.position.set(0, 0.42, zoom ? 4.32 : 6.25);
    camera.lookAt(0, 0, 0);
    plinth.position.y = base - 0.265 * unit;
    plinth.scale.set(radius / 1.93, unit, (radius / 1.93) * 0.78);
    const spin = (shift * 2 * Math.PI) / N;
    for (const disc of plinth.children.slice(0, 4)) disc.rotation.y = -spin;
    silk.update(spin * 3.5, wave, radius * 1.03, base, unit);
    models.forEach((model, i) => {
      const d = ((i - shift + N * 1.5) % N) - N / 2;
      const u = Math.abs(d),
        first = Math.min(1, u),
        side = Math.sign(d);
      const depth = phone ? clamp(u / 1.5) : clamp(u / 2.5);
      const fade = 1 - curve((u - (phone ? 1 : 2)) / 0.5);
      const focal = 1 - curve(first);
      const scale =
        unit *
        fade *
        (phone ? 0.47 + focal * 0.53 : 0.72 - 0.25 * depth + focal * 0.22);
      const horizontal = phone
        ? first * 1.34 + Math.max(0, u - 1) * 0.68
        : first * 1.59 + Math.max(0, u - 1) * 1.34;
      const xx = side * unit * horizontal;
      const z = unit * (0.16 - 1.78 * depth);
      const y =
        base + unit * (1.39 - 0.15 * depth + 0.06 * Math.sin(u * Math.PI));
      const size = pieces[i].height;
      model.visible = fade > 0.001;
      model.scale.setScalar(scale);
      model.position.set(xx, y - 0.08 * unit * (size - 2), z);
      model.rotation.y =
        -0.21 * d + focal * angle + Math.sin(d * Math.PI) * 0.49;
      const spot = shadows[i];
      spot.visible = model.visible;
      spot.scale.setScalar((scale / unit) * 0.68);
      spot.position.set(xx / plinth.scale.x, 0.27, z / plinth.scale.z);
    });
    gl.render(scene, camera);
    if (!ready) {
      ready = true;
      onReady();
    }
  }
  const loader = new GLTFLoader();
  Promise.all(
    pieces.map(async (piece) => {
      const mesh = (await loader.loadAsync("./" + piece.file + ".glb")).scene;
      const box = new T.Box3().setFromObject(mesh);
      const centre = box.getCenter(new T.Vector3());
      mesh.position.sub(centre);
      mesh.traverse((o) => {
        if (o instanceof T.Mesh) {
          if (o.material.name.startsWith("Garnet"))
            o.material.color.set("#73142b");
          if (o.material.name.startsWith("Petrol"))
            o.material.color.set("#064460");
          if (o.material.name.startsWith("Cashmere"))
            o.material.color.set("#ebdcc8");
        }
      });
      const frame = new T.Group();
      frame.add(mesh);
      frame.scale.setScalar(
        Math.min(
          piece.height / (box.max.y - box.min.y),
          1.74 / (box.max.x - box.min.x),
        ),
      );
      const carrier = new T.Group();
      carrier.add(frame);
      return carrier;
    }),
  )
    .then((parts) => {
      if (!alive) return;
      models.push(...parts);
      scene.add(...models);
      request();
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
  const raycaster = new T.Raycaster();
  el.onpointerdown = (e) => {
    el.setPointerCapture(e.pointerId);
    drag = true;
    x = e.clientX;
    travel = 0;
  };
  el.onpointermove = (e) => {
    if (!drag) return;
    const delta = e.clientX - x;
    travel += Math.abs(delta);
    angle += delta * 0.015;
    x = e.clientX;
    request();
  };
  el.onpointerup = (e) => {
    if (!drag || travel > 6) return;
    const r = el.getBoundingClientRect();
    raycaster.setFromCamera(
      new T.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        1 - (2 * (e.clientY - r.top)) / r.height,
      ),
      camera,
    );
    const hit = raycaster.intersectObjects(
      models.filter((m) => m.visible),
      true,
    )[0];
    if (!hit) return;
    let root: T.Object3D = hit.object;
    while (root.parent && root.parent !== scene) root = root.parent;
    const n = models.indexOf(root as T.Group);
    if (n >= 0 && n !== active) choose(n);
  };
  el.onlostpointercapture = () => (drag = false);
  el.ondblclick = () => {
    zoom = !zoom;
    request();
  };
  el.onkeydown = (e) => {
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      angle += e.key === "ArrowLeft" ? -0.3 : 0.3;
      request();
    }
  };
  window.addEventListener("scroll", request);
  return {
    reset() {
      angle = 0;
      zoom = false;
      request();
    },
    dispose() {
      alive = false;
      cancelAnimationFrame(raf);
      resize.disconnect();
      window.removeEventListener("scroll", request);
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          for (const m of [o.material].flat()) m.dispose();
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
