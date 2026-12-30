import {
  WebGLRenderer,
  Scene,
  OrthographicCamera,
  PlaneGeometry,
  Mesh,
  ShaderMaterial,
  DoubleSide,
  Color,
} from "three";

// A travelling wave bends a subdivided square along its bias. Tangents
// from the deformed surface give the satin highlights their direction.
const vertexShader = `
uniform float phase;
varying vec3 point;
varying vec2 coord;
void main(){
 vec2 p=position.xy;
 float a=phase+p.y*3.4+p.x*1.7;
 float b=p.x*7.0-p.y*3.2+sin(a)*1.35+phase;
 float fold=.13*sin(a)+.07*sin(b)+.022*sin(2.*b+.7);
 point=vec3(p.x*(.96+.07*cos(a))+.09*sin(a+.5),p.y+.08*sin(phase+p.x*4.)+.035*cos(b),fold);
 coord=uv;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
}`;
const fragmentShader = `
uniform vec3 dye;
uniform float alpha;
varying vec3 point;
varying vec2 coord;
void main(){
 vec3 n=normalize(cross(dFdx(point),dFdy(point)));
 vec3 key=normalize(vec3(-.55,.83,.55));
 float light=max(0.,dot(n,key));
 float silk=pow(max(dot(n,normalize(vec3(-.42,.57,1.))),0.),17.);
 float rim=pow(1.-abs(n.z),2.);
 vec2 edge=min(coord,1.-coord);
 float hem=1.-smoothstep(.002,.008,min(edge.x,edge.y));
 vec3 color=dye*(.22+light*.87)+mix(dye,vec3(1.,.91,.78),.50)*(.63*silk+.28*rim+.055*hem);
 gl_FragColor=vec4(color,alpha);
 #include <colorspace_fragment>
}`;
export function silks(el: HTMLDivElement) {
  const gl = new WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const scene = new Scene(),
    camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
  camera.position.z = 12;
  const geo = new PlaneGeometry(1, 1, 28, 24);
  const cloths = [
    "#152f49",
    "#813126",
    "#eed5b3",
    "#bf935e",
    "#5a263e",
    "#284c60",
    "#a45126",
    "#ede3cd",
    "#293244",
  ].map((color, i) => {
    const mat = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        phase: { value: i },
        dye: { value: new Color(color) },
        alpha: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      side: DoubleSide,
    });
    const mesh = new Mesh(geo, mat);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  });
  void gl.compileAsync(scene, camera).catch(() => {});
  gl.domElement.className = "silkFlight";
  gl.domElement.setAttribute("aria-hidden", "true");
  gl.domElement.hidden = true;
  el.appendChild(gl.domElement);
  let width = 0,
    height = 0;
  return {
    draw(progress: number, w: number, h: number, direction: number) {
      gl.domElement.hidden = progress <= 0 || progress >= 1;
      if (gl.domElement.hidden) return;
      if (width !== w || height !== h) {
        width = w;
        height = h;
        const ratio = Math.min(1, devicePixelRatio, 820 / w);
        gl.setSize(w * ratio, h * ratio, false);
        camera.left = -w / 2;
        camera.right = w / 2;
        camera.top = h / 2;
        camera.bottom = -h / 2;
        camera.updateProjectionMatrix();
      }
      cloths.forEach((m, i) => {
        const side = direction * (i % 2 === 0 ? 1 : -1);
        const f = progress * 1.56 - i * 0.07;
        m.visible = f > 0 && f < 1;
        if (!m.visible) return;
        const travel = f * f;
        const size = Math.min(w * 0.36, h * 0.52) * (0.25 + travel * 1.12);
        m.scale.setScalar(size);
        m.position.set(
          side * w * (0.14 + travel * 0.48),
          h *
            ((i % 4 < 2 ? -0.13 : 0.13) * (0.55 + 1.7 * f) +
              0.048 * Math.sin(i * 3.7 + f * 5) -
              0.015),
          f * 4,
        );
        m.rotation.set(
          0.25 * Math.sin(i + f * 5),
          side * (0.35 - 0.48 * f),
          side * (i * 0.81 + f * 1.56),
        );
        m.material.uniforms.phase.value = i * 2.3 + f * 4.7;
        m.material.uniforms.alpha.value = Math.min(
          0.91,
          f * 6,
          (1 - f) * 7,
          (1 - progress) * 9,
        );
      });
      gl.render(scene, camera);
    },
    dispose() {
      cloths.forEach((m) => m.material.dispose());
      geo.dispose();
      gl.dispose();
      gl.domElement.remove();
    },
  };
}
