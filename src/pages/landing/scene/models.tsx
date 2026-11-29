// Everything in the room, built in code from simple low-poly shapes (no downloaded models), so the
// scene weighs a few kilobytes and keeps one "maqueta" style: a student's desk in the afternoon.
import { forwardRef, useLayoutEffect, useMemo } from "react";
import { Color, Group, InstancedMesh, Matrix4, Mesh, Quaternion, Texture, Vector3 } from "three";
import { chamferBox, mat } from "./geo";
import { AREAS, C } from "./palette";
import { BARRIER_PIVOT, PHONE, PHONE_TILT, TOWER, TOWER_N } from "./timeline";

const DESK_Y = 0.76;

// ---------------- Room ----------------

export function Room() {
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[30, 30]} />
        <meshStandardMaterial color={C.floor} roughness={1} />
      </mesh>
      {/* Back wall with a window */}
      <mesh position={[0, 2.2, -1.05]} receiveShadow>
        <planeGeometry args={[14, 4.4]} />
        <meshStandardMaterial color={C.wall} roughness={1} />
      </mesh>
      <group position={[0.75, 1.75, -1.04]}>
        <mesh position={[0, 0, 0.005]}>
          <planeGeometry args={[1.5, 1.05]} />
          <meshBasicMaterial color={C.sky} />
        </mesh>
        {/* Clouds and the sun, low in the afternoon */}
        <mesh position={[0.42, 0.2, 0.01]}>
          <circleGeometry args={[0.11, 24]} />
          <meshBasicMaterial color="#fff1cf" />
        </mesh>
        {[
          [-0.4, 0.22, 0.2],
          [-0.15, 0.3, 0.14],
          [0.05, -0.12, 0.17],
        ].map(([x, y, s], i) => (
          <mesh key={i} position={[x, y, 0.012]} scale={[s * 2.2, s * 0.7, 1]}>
            <circleGeometry args={[0.5, 20]} />
            <meshBasicMaterial color="#f4f6ff" />
          </mesh>
        ))}
        {/* Frame and mullions */}
        {[
          [0, 0.55, 1.62, 0.07],
          [0, -0.55, 1.62, 0.09],
          [-0.78, 0, 0.07, 1.16],
          [0.78, 0, 0.07, 1.16],
          [0, 0, 0.04, 1.06],
          [0, 0.02, 1.52, 0.04],
        ].map(([x, y, w, h], i) => (
          <mesh key={i} position={[x, y, 0.03]} material={mat(C.blanco, { rough: 0.7 })} castShadow>
            <boxGeometry args={[w, h, 0.05]} />
          </mesh>
        ))}
      </group>
      {/* A shelf with books, in the area colours */}
      <group position={[-1.55, 1.78, -0.92]}>
        <mesh material={mat(C.woodDark)} castShadow receiveShadow>
          <boxGeometry args={[1.1, 0.04, 0.24]} />
        </mesh>
        {Array.from({ length: 11 }, (_, i) => {
          const h = 0.2 + ((i * 37) % 9) / 90;
          const w = 0.035 + ((i * 13) % 4) / 200;
          const x = -0.48 + i * 0.07 + (i > 6 ? 0.08 : 0);
          return (
            <mesh key={i} position={[x, 0.02 + h / 2, 0]} rotation-z={i === 10 ? -0.32 : 0} material={mat(i % 3 === 0 ? AREAS[i % 5] : i % 3 === 1 ? C.paperShade : "#cfc9e6")} castShadow>
              <boxGeometry args={[w, h, 0.17]} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

// ---------------- Desk and things on it ----------------

export function Desk() {
  return (
    <group>
      <mesh position={[0, DESK_Y - 0.03, -0.25]} geometry={chamferBox(3.0, 0.06, 1.3, 0.02)} material={mat(C.wood, { rough: 0.75 })} castShadow receiveShadow />
      {[
        [-1.42, -0.82],
        [1.42, -0.82],
        [-1.42, 0.32],
        [1.42, 0.32],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, (DESK_Y - 0.06) / 2, z]} material={mat(C.woodDark)} castShadow>
          <boxGeometry args={[0.06, DESK_Y - 0.06, 0.06]} />
        </mesh>
      ))}
      {/* A drawer block */}
      <mesh position={[1.05, 0.42, -0.25]} geometry={chamferBox(0.7, 0.6, 1.1, 0.02)} material={mat("#e3dcd0")} castShadow receiveShadow />
    </group>
  );
}

export function Laptop() {
  return (
    <group position={[-0.05, DESK_Y, -0.32]} rotation-y={0.18}>
      <mesh position={[0, 0.01, 0]} geometry={chamferBox(0.56, 0.02, 0.38, 0.01)} material={mat(C.metal, { rough: 0.5, metal: 0.2 })} castShadow />
      <group position={[0, 0.02, -0.19]} rotation-x={-0.32}>
        <mesh position={[0, 0.19, 0]} geometry={chamferBox(0.56, 0.38, 0.016, 0.006)} material={mat(C.metal, { rough: 0.5, metal: 0.2 })} castShadow />
        {/* A PDF, open on page one */}
        <mesh position={[0, 0.19, 0.009]}>
          <planeGeometry args={[0.52, 0.33]} />
          <meshStandardMaterial color={C.paper} emissive={C.blanco} emissiveIntensity={0.25} roughness={0.8} />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[-0.04 + (i === 0 ? -0.08 : 0), 0.32 - i * 0.034, 0.011]}>
            <planeGeometry args={[i === 0 ? 0.24 : 0.38 - (i % 3) * 0.05, i === 0 ? 0.018 : 0.008]} />
            <meshBasicMaterial color={i === 0 ? C.acento : "#c9c6d8"} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

export function Lamp() {
  return (
    <group position={[1.15, DESK_Y, -0.62]}>
      <mesh position={[0, 0.015, 0]} material={mat(C.lamp)} castShadow>
        <cylinderGeometry args={[0.1, 0.11, 0.03, 18]} />
      </mesh>
      <mesh position={[0.04, 0.24, 0]} rotation-z={-0.35} material={mat(C.lamp)} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.48, 8]} />
      </mesh>
      <mesh position={[-0.06, 0.52, 0.06]} rotation-z={0.9} rotation-x={0.3} material={mat(C.lamp)} castShadow>
        <cylinderGeometry args={[0.012, 0.012, 0.36, 8]} />
      </mesh>
      <group position={[-0.24, 0.58, 0.14]} rotation-z={0.6} rotation-x={0.35}>
        <mesh material={mat(C.acento)} castShadow>
          <coneGeometry args={[0.1, 0.16, 18, 1, true]} />
        </mesh>
        <mesh position={[0, -0.06, 0]}>
          <sphereGeometry args={[0.035, 12, 8]} />
          <meshBasicMaterial color="#fff6dc" />
        </mesh>
      </group>
    </group>
  );
}

export function DeskThings() {
  return (
    <group>
      {/* Mug */}
      <group position={[0.95, DESK_Y, 0.12]}>
        <mesh position={[0, 0.055, 0]} material={mat(C.blanco, { rough: 0.6 })} castShadow>
          <cylinderGeometry args={[0.045, 0.04, 0.11, 18]} />
        </mesh>
        <mesh position={[0.05, 0.06, 0]} rotation-z={Math.PI / 2} material={mat(C.blanco, { rough: 0.6 })}>
          <torusGeometry args={[0.025, 0.008, 8, 16]} />
        </mesh>
        <mesh position={[0, 0.098, 0]} rotation-x={-Math.PI / 2}>
          <circleGeometry args={[0.04, 18]} />
          <meshStandardMaterial color="#6b4a32" />
        </mesh>
      </group>
      {/* Pencil cup */}
      <group position={[-0.32, DESK_Y, 0.15]}>
        <mesh position={[0, 0.06, 0]} material={mat(C.acento)} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 0.12, 14]} />
        </mesh>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[Math.cos(i * 1.6) * 0.016, 0.15, Math.sin(i * 1.6) * 0.016]} rotation-z={(i - 1.5) * 0.12} material={mat(i % 2 ? "#e6cf72" : C.fallo)} castShadow>
            <cylinderGeometry args={[0.006, 0.006, 0.17, 6]} />
          </mesh>
        ))}
      </group>
      {/* A notebook, closed */}
      <mesh position={[-0.5, DESK_Y + 0.012, 0.22]} rotation-y={0.35} geometry={chamferBox(0.22, 0.024, 0.3, 0.004)} material={mat(C.ganado)} castShadow />
      {/* Plant */}
      <group position={[1.3, DESK_Y, 0.05]}>
        <mesh position={[0, 0.06, 0]} material={mat(C.pot)} castShadow>
          <cylinderGeometry args={[0.07, 0.055, 0.12, 14]} />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[Math.cos(i * 0.9) * 0.05, 0.2, Math.sin(i * 0.9) * 0.05]} rotation={[Math.sin(i) * 0.5, i, Math.cos(i * 0.9) * 0.6]} material={mat(C.plant)} castShadow>
            <coneGeometry args={[0.03, 0.2, 5]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

// ---------------- The tower of PDFs ----------------

type Slab = { y: number; h: number; ry: number; x: number; z: number; color: Color; cover: boolean };

/** 150 printed booklets stacked to the ceiling: 1.118 PDFs, never opened. */
export const Tower = forwardRef<InstancedMesh>(function Tower(_, ref) {
  const { slabs, geometry, material } = useMemo(() => {
    let y = 0;
    const out: Slab[] = [];
    let seed = 7;
    const rnd = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = 0; i < TOWER_N; i++) {
      const h = 0.009 + rnd() * 0.016;
      const cover = rnd() < 0.32;
      out.push({
        y: y + h / 2,
        h,
        ry: (rnd() - 0.5) * 0.5,
        x: (rnd() - 0.5) * 0.05 + Math.sin(i * 0.11) * 0.03,
        z: (rnd() - 0.5) * 0.05,
        color: new Color(cover ? AREAS[Math.floor(rnd() * AREAS.length)] : rnd() < 0.5 ? C.paper : C.paperShade),
        cover,
      });
      y += h;
    }
    return { slabs: out, geometry: chamferBox(0.21, 1, 0.297, 0.004), material: mat(C.blanco, { rough: 0.95 }) };
  }, []);
  // Not culled: its bounding sphere is computed before the booklets are laid out, around the base only.
  return <instancedMesh ref={ref} args={[geometry, material, TOWER_N]} castShadow receiveShadow frustumCulled={false} userData={{ slabs }} position={[TOWER.x, TOWER.y, TOWER.z]} />;
});

const m4 = new Matrix4();
const q = new Quaternion();
const up = new Vector3(0, 1, 0);
const p3 = new Vector3();
const s3 = new Vector3();
const glow = new Color(C.acento);
const tmpColor = new Color();
export const OPENED = [23, 71, 118];

/** Lays the tower out for this moment: how much of it has landed, and the three that were opened. */
export function layTower(mesh: InstancedMesh, grow: number, opened: number) {
  const slabs = mesh.userData.slabs as Slab[];
  const shown = Math.round(grow * TOWER_N);
  mesh.count = Math.max(0, shown);
  for (let i = 0; i < shown; i++) {
    const s = slabs[i];
    // The newest booklets fall into place from just above.
    const fall = Math.max(0, (i - (grow * TOWER_N - 6)) / 6);
    const k = OPENED.indexOf(i);
    const out = k >= 0 ? opened * 0.2 : 0;
    p3.set(s.x + out * Math.cos(s.ry), s.y + fall * 0.25, s.z - out * Math.sin(s.ry));
    q.setFromAxisAngle(up, s.ry);
    s3.set(1, s.h, 1);
    m4.compose(p3, q, s3);
    mesh.setMatrixAt(i, m4);
    mesh.setColorAt(i, k >= 0 ? tmpColor.copy(s.color).lerp(glow, opened) : s.color);
  }
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
}

export function towerTop(mesh: InstancedMesh | null) {
  const slabs = (mesh?.userData.slabs as Slab[] | undefined) ?? [];
  const last = slabs[slabs.length - 1];
  return last ? last.y + last.h : 2;
}

// ---------------- Phone, stand and the toll barrier ----------------

export function Phone({ texture }: { texture: Texture }) {
  return (
    <group position={[PHONE.x, PHONE.y, PHONE.z]} rotation-x={PHONE_TILT}>
      <mesh geometry={chamferBox(0.08, 0.166, 0.009, 0.004)} material={mat(C.phone, { rough: 0.4 })} castShadow />
      <mesh position={[0, 0, 0.0052]}>
        <planeGeometry args={[0.072, 0.152]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function Stand() {
  return (
    <group position={[PHONE.x, DESK_Y, PHONE.z - 0.02]}>
      <mesh position={[0, 0.006, 0]} geometry={chamferBox(0.1, 0.012, 0.09, 0.004)} material={mat(C.lamp)} castShadow />
      <mesh position={[0, 0.07, -0.03]} rotation-x={PHONE_TILT} material={mat(C.lamp)} castShadow>
        <boxGeometry args={[0.05, 0.13, 0.008]} />
      </mesh>
      <mesh position={[0, 0.02, 0.025]} material={mat(C.lamp)}>
        <boxGeometry args={[0.09, 0.012, 0.012]} />
      </mesh>
    </group>
  );
}

const STRIPES = 8;
export const MAX_LIGHTS = 8;
const ARM = 0.17;

/** A small toll barrier at the foot of the phone: purple and white, with one light per question. */
export const Barrier = forwardRef<Group, { lights: React.MutableRefObject<(Mesh | null)[]> }>(function Barrier({ lights }, arm) {
  const off = useMemo(() => mat("#d9d6e8", { rough: 0.6 }), []);
  useLayoutEffect(() => {
    lights.current.forEach((m) => m && (m.material = off));
  }, [lights, off]);
  return (
    <group position={[BARRIER_PIVOT.x, DESK_Y, BARRIER_PIVOT.z]}>
      <mesh position={[0, 0.012, 0]} geometry={chamferBox(0.05, 0.024, 0.05, 0.006)} material={mat(C.ink)} castShadow />
      <mesh position={[0, (BARRIER_PIVOT.y - DESK_Y) / 2 + 0.01, 0]} material={mat(C.blanco, { rough: 0.6 })} castShadow>
        <boxGeometry args={[0.022, BARRIER_PIVOT.y - DESK_Y, 0.022]} />
      </mesh>
      <group ref={arm} position={[0, BARRIER_PIVOT.y - DESK_Y, 0.016]}>
        {/* The arm points left from the pivot; the group rotates it up and down. */}
        {Array.from({ length: STRIPES }, (_, i) => (
          <mesh key={i} position={[-(i + 0.5) * (ARM / STRIPES), 0, 0]} material={mat(i % 2 ? C.blanco : C.acento, { rough: 0.55 })} castShadow>
            <boxGeometry args={[ARM / STRIPES, 0.012, 0.01]} />
          </mesh>
        ))}
        {Array.from({ length: MAX_LIGHTS }, (_, i) => (
          <mesh key={`l${i}`} ref={(m) => (lights.current[i] = m)} position={[-0.012 - i * ((ARM - 0.02) / (MAX_LIGHTS - 1)), 0.011, 0.006]}>
            <sphereGeometry args={[0.0042, 10, 8]} />
          </mesh>
        ))}
        <mesh position={[0.004, 0, 0]} material={mat(C.ink)}>
          <cylinderGeometry args={[0.012, 0.012, 0.03, 12]} />
        </mesh>
      </group>
    </group>
  );
});

export const lightMats = {
  off: mat("#d9d6e8", { rough: 0.6 }),
  next: mat(C.acento, { emissive: C.acento }),
  ok: mat(C.ganado, { emissive: "#1d6b45" }),
  wrong: mat(C.fallo, { emissive: "#8a520f" }),
};

