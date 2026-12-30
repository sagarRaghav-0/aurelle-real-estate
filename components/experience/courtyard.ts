import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";
import { tour } from "../../config/tour";
import { noiseTile, reflectingPool, skyDome, villaMaterial } from "./villaMaterials";

function entrance(scene: T.Scene) {
  const frame = new T.MeshBasicMaterial({ color: 0x392820 });
  const metal = new T.MeshBasicMaterial({ color: 0xd2a366 });
  const pane = new T.MeshBasicMaterial({
    color: 0x9dc2d3,
    transparent: true,
    opacity: 0.085,
    depthWrite: false,
  });
  const panels = [-1, 1].map((side) => {
    const door = new T.Group();
    const glass = new T.Mesh(new T.PlaneGeometry(1.48, 3.37), pane);
    glass.position.y = 1.72;
    door.add(glass);
    for (const edge of [-1, 1]) {
      const rail = new T.Mesh(new T.BoxGeometry(0.049, 3.43, 0.064), frame);
      rail.position.set(edge * 0.726, 1.715, 0);
      const bar = new T.Mesh(new T.BoxGeometry(1.5, 0.052, 0.072), frame);
      bar.position.set(0, 1.715 + 1.686 * edge, 0);
      door.add(rail, bar);
    }
    const handle = new T.Mesh(new T.CylinderGeometry(0.02, 0.02, 0.99, 12), metal);
    handle.position.set(-side * 0.598, 1.31, 0.076);
    door.add(handle);
    scene.add(door);
    return door;
  });
  return (z: number) => {
    const open = 1 - T.MathUtils.smoothstep(z, 1.8, 7.8);
    panels[0].position.set(-0.75 - 1.51 * open, 0, 0.16);
    panels[1].position.set(0.75 + 1.51 * open, 0, 0.16);
  };
}
export async function createCourtyard(canvas: HTMLCanvasElement, signal: AbortSignal) {
  const response = await fetch(tour.model, { signal });
  if (!response.ok) throw new Error("Villa model unavailable");
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const asset = await loader.parseAsync(await response.arrayBuffer(), "");
  signal.throwIfAborted();
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(46, 1, 0.055, 128);
  const night = { value: 0 };
  const tile = noiseTile();
  const finish = villaMaterial(night, tile);
  // Standard materials on a replacement building get their own sun and skylight.
  const skyLight = new T.HemisphereLight(0xfff9ec, 0x9c8068, 1.68);
  const sun = new T.DirectionalLight(0xffdeab, 1.65);
  sun.position.set(-8, 12, 9);
  scene.add(skyLight, sun);
  asset.scene.traverse((part) => {
    if (part instanceof T.Mesh && part.geometry.hasAttribute("_bake")) {
      part.material.dispose();
      part.material = finish;
    }
  });
  scene.add(asset.scene, skyDome(night));
  const pool = tour.courtyardDetails ? reflectingPool(tile, night) : undefined;
  if (pool) scene.add(pool);
  const doors = tour.courtyardDetails ? entrance(scene) : undefined;
  const spline = (points: number[][]) =>
    new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z)));
  const travel = spline(tour.camera),
    focus = spline(tour.lookAt);
  const target = new T.Vector3();
  let w = 0,
    h = 0,
    last = -1,
    disposed = false;
  // Only draw when something changes. The tour has no idle animation loop.
  function draw(progress: number) {
    if (disposed || signal.aborted) return;
    const width = canvas.clientWidth,
      height = canvas.clientHeight;
    if (!width || !height) return;
    const dark = document.documentElement.dataset.theme === "dark" ? 1 : 0;
    if (progress === last && width === w && height === h && night.value === dark) return;
    if (width !== w || height !== h) {
      w = width;
      h = height;
      const ratio = Math.min(window.devicePixelRatio, 1.6, Math.sqrt(1800000 / (w * h)));
      renderer.setSize(Math.round(w * ratio), Math.round(h * ratio), false);
    }
    last = progress;
    night.value = dark;
    skyLight.intensity = dark ? 0.63 : 1.68;
    sun.intensity = dark ? 0.25 : 1.65;
    const aspect = w / h,
      portrait = T.MathUtils.smoothstep(1 / aspect, 0.65, 2);
    camera.aspect = aspect;
    camera.fov = 43 + portrait * 22 + T.MathUtils.smoothstep(progress, 0.27, 0.93) * 12;
    camera.updateProjectionMatrix();
    travel.getPoint(progress, camera.position);
    focus.getPoint(progress, target);
    camera.position.x *= 1 - 0.68 * portrait * (1 - progress);
    camera.position.z += 4.8 * portrait * (1 - progress) ** 3;
    camera.lookAt(target);
    doors?.(camera.position.z);
    if (pool) pool.visible = camera.position.z > 4.4;
    renderer.render(scene, camera);
  }
  function dispose() {
    if (disposed) return;
    disposed = true;
    pool?.dispose();
    pool?.removeFromParent();
    pool?.geometry.dispose();
    const unique = new Set<T.Material>([finish]);
    scene.traverse((part) => {
      if (part instanceof T.Mesh) {
        part.geometry.dispose();
        if (Array.isArray(part.material)) part.material.forEach((m: T.Material) => unique.add(m));
        else unique.add(part.material);
      }
    });
    const textures = new Set<T.Texture>();
    for (const m of unique) {
      for (const value of Object.values(m)) if (value instanceof T.Texture) textures.add(value);
      m.dispose();
    }
    textures.forEach((t) => t.dispose());
    tile.dispose();
    renderer.dispose();
  }
  return { draw, dispose };
}
