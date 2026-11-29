import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import { Group, InstancedMesh, Mesh, NeutralToneMapping, PerspectiveCamera, Vector3 } from "three";
import { ease, story } from "../story";
import { Barrier, Desk, DeskThings, Lamp, Laptop, layTower, lightMats, Phone, Room, Stand, Tower, towerTop } from "./models";
import { C } from "./palette";
import { makeScreen } from "./screen";
import { barrierAngle, cameraAt, lightsAt, opened, PHONE, pdfCount, screenAt, TOWER, towerGrow } from "./timeline";

type Label = { el: HTMLElement; at: Vector3; show: (t: number) => number };

function World({ small }: { small: boolean }) {
  const tower = useRef<InstancedMesh>(null);
  const arm = useRef<Group>(null);
  const lights = useRef<(Mesh | null)[]>([]);
  const screen = useMemo(() => makeScreen(), []);
  const pos = useMemo(() => new Vector3(), []);
  const target = useMemo(() => new Vector3(), []);
  const tmp = useMemo(() => new Vector3(), []);
  const labels = useRef<Label[]>([]);
  const counter = useRef<HTMLElement | null>(null);
  const { camera, size, invalidate } = useThree();

  useEffect(() => {
    story.invalidate = invalidate;
    const q = (id: string) => document.querySelector<HTMLElement>(`[data-label="${id}"]`);
    const list: Label[] = [];
    const top = towerTop(tower.current);
    const add = (id: string, at: Vector3, show: (t: number) => number) => {
      const el = q(id);
      if (el) list.push({ el, at, show });
    };
    add("pdfs", new Vector3(TOWER.x + 0.2, TOWER.y + top * 0.55, TOWER.z + 0.1), (t) => ease(t, 0.95, 1.1) * (1 - ease(t, 1.95, 2.1)));
    add("n1", new Vector3(PHONE.x - 0.13, PHONE.y + 0.16, PHONE.z), (t) => ease(t, 2.12, 2.24) * (1 - ease(t, 2.88, 2.98)));
    add("n2", new Vector3(PHONE.x + 0.15, PHONE.y + 0.07, PHONE.z), (t) => ease(t, 2.3, 2.42) * (1 - ease(t, 2.88, 2.98)));
    add("n3", new Vector3(PHONE.x - 0.15, PHONE.y - 0.04, PHONE.z), (t) => ease(t, 2.48, 2.6) * (1 - ease(t, 2.88, 2.98)));
    labels.current = list;
    counter.current = document.querySelector<HTMLElement>("[data-count]");
    invalidate();
    return () => {
      story.invalidate = () => {};
    };
  }, [invalidate]);

  useFrame(() => {
    const t = story.t;
    const cam = camera as PerspectiveCamera;
    const W = size.width;
    const H = size.height;
    const aspect = W / H;
    const portrait = aspect < 0.95;

    if (tower.current) layTower(tower.current, towerGrow(t), opened(t));
    if (counter.current) {
      const n = pdfCount(t).toLocaleString("es-CO");
      if (counter.current.textContent !== n) counter.current.textContent = n;
      counter.current.parentElement?.classList.toggle("opened", opened(t) > 0.5);
    }
    screen.draw(screenAt(t));
    if (arm.current) arm.current.rotation.z = -barrierAngle(t);
    const l = lightsAt(t);
    lights.current.forEach((m, i) => {
      if (!m) return;
      m.visible = i < l.slots;
      m.material = i < l.lit ? (i === l.wrongAt ? lightMats.wrong : lightMats.ok) : i === l.lit && t > 3.2 && t < 3.98 ? lightMats.next : lightMats.off;
    });

    // Camera: portrait screens step back for the wide shots, and the frame slides so the subject
    // clears the text (on the left on wide screens, below the caption on phones).
    const close = ease(t, 1.95, 2.3) * (1 - ease(t, 4.15, 4.6));
    const k = portrait ? 1 + Math.min(0.9, (0.95 - aspect) * 1.8) * (1 - 0.55 * close) : 1;
    cameraAt(t, pos, target, k);
    cam.position.copy(pos);
    cam.lookAt(target);
    const fov = portrait ? 48 : 36;
    if (cam.fov !== fov) cam.fov = fov;
    if (portrait) cam.setViewOffset(W, H, 0, H * (-0.2 + 0.36 * ease(t, 0.8, 1.15)), W, H);
    else cam.setViewOffset(W, H, -W * 0.16, 0, W, H);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();

    for (const lb of labels.current) {
      const o = lb.show(t);
      if (o <= 0.001) {
        if (lb.el.style.opacity !== "0") lb.el.style.opacity = "0";
        continue;
      }
      tmp.copy(lb.at).project(cam);
      const x = Math.min(W - 110, Math.max(110, (tmp.x * 0.5 + 0.5) * W));
      const y = Math.min(H - 30, Math.max(120, (-tmp.y * 0.5 + 0.5) * H));
      lb.el.style.opacity = String(o);
      lb.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -50%) scale(${(0.9 + 0.1 * o).toFixed(3)})`;
    }
  });

  return (
    <>
      <color attach="background" args={[C.bg]} />
      <hemisphereLight args={["#f4f2ff", "#b9b2cf", 1.25]} />
      <directionalLight position={[-3, 3, 4]} intensity={0.7} color="#eef0ff" />
      {/* Afternoon sun through the window */}
      <directionalLight
        position={[2.6, 3.6, -3.4]}
        intensity={2.4}
        color="#ffe9c7"
        castShadow
        shadow-mapSize={small ? [1024, 1024] : [2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
        shadow-camera-left={-3}
        shadow-camera-right={3}
        shadow-camera-top={3}
        shadow-camera-bottom={-3}
        shadow-camera-near={0.5}
        shadow-camera-far={12}
      />
      <pointLight position={[0.92, 1.3, -0.45]} intensity={0.6} distance={2.2} color="#fff1d6" />
      <Room />
      <Desk />
      <Laptop />
      <Lamp />
      <DeskThings />
      <Tower ref={tower} />
      <Stand />
      <Phone texture={screen.texture} />
      <Barrier ref={arm} lights={lights} />
    </>
  );
}

export function Scene() {
  const small = typeof window !== "undefined" && window.innerWidth < 800;
  return (
    <Canvas
      className="scene"
      shadows="percentage"
      frameloop="demand"
      dpr={small ? [1, 1.35] : [1, 1.75]}
      camera={{ fov: 36, near: 0.02, far: 60, position: [-1.95, 1.72, 3.05] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = NeutralToneMapping;
        gl.toneMappingExposure = 1.0;
      }}
      aria-hidden="true"
    >
      <World small={small} />
    </Canvas>
  );
}

