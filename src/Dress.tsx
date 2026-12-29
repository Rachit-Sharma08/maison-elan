import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

export default function Dress() {
  const ref = useRef<HTMLDivElement>(null);
  const [error, fail] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      fail(true);
      return;
    }
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(36, 1, 0.1, 50);
    const pm = new T.PMREMGenerator(renderer),
      room = new RoomEnvironment();
    const env = pm.fromScene(room, 0.04);
    scene.environment = env.texture;
    scene.environmentIntensity = 0.5;
    room.dispose();
    pm.dispose();
    const sun = new T.DirectionalLight(0xffecde, 1.45);
    sun.position.set(3, 3, 4);
    scene.add(sun);
    camera.position.z = 6;
    renderer.setPixelRatio(Math.min(1.5, devicePixelRatio));
    el.append(renderer.domElement);
    let mesh: T.Group | undefined,
      angle = 0,
      drag = false,
      x = 0,
      zoom = false,
      alive = true;
    function render() {
      if (!mesh) return;
      const b = el.getBoundingClientRect();
      if (b.bottom < 0 || b.top > innerHeight) return;
      mesh.rotation.y =
        angle +
        (matchMedia("(prefers-reduced-motion: reduce)").matches
          ? 0
          : ((innerHeight / 2 - b.top - b.height / 2) / innerHeight) * 4);
      camera.position.z =
        (zoom ? 3.8 : 6.38) * Math.max(1, 0.53 / camera.aspect);
      renderer.render(scene, camera);
    }
    new GLTFLoader().load(
      "./garnet.glb",
      (g) => {
        if (alive) {
          mesh = g.scene;
          scene.add(mesh);
          render();
        }
      },
      undefined,
      () => fail(true),
    );
    const resize = new ResizeObserver(() => {
      camera.aspect = el.clientWidth / el.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(el.clientWidth, el.clientHeight);
      render();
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
        render();
      }
    };
    el.onlostpointercapture = () => (drag = false);
    el.ondblclick = () => {
      zoom = !zoom;
      render();
    };
    el.onkeydown = (e) => {
      if (e.key.startsWith("Arrow")) {
        angle += e.key === "ArrowLeft" ? -0.35 : 0.35;
        render();
      }
    };
    window.addEventListener("scroll", render);
    return () => {
      alive = false;
      resize.disconnect();
      window.removeEventListener("scroll", render);
      mesh?.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      env.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);
  return (
    <div
      className="dress"
      tabIndex={0}
      aria-label="Garnet dress, drag horizontally or use arrow keys to rotate"
      ref={ref}
    >
      {error && <img src="./2.webp" alt="Garnet dress" />}
      <small>
        {error ? "Garnet silk" : "Drag to rotate  ·  Double tap to zoom"}
      </small>
    </div>
  );
}
