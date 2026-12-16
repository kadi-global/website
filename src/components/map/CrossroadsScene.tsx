"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import data from "@/content/crossroads.json";
import type { Anchor, MapCity } from "./cities";

const SIGNAL = new THREE.Color("#ffd100");
const DOT = new THREE.Color("#8c8c88");
const RING = new THREE.Color("#3d3b36");
const LABEL_INK = "#f4f1ec";
const LABEL_MUTED = "#b4b1a8";
const SCALE = 1 / 1000; // km → world units
/** Below this canvas width the map drops distances and ring labels and names a spread-out subset. */
const COMPACT_W = 560;
const COMPACT_CITIES = new Set(["london", "berlin", "cairo", "dubai", "lagos", "nairobi"]);

type SceneProps = {
  cities: MapCity[];
  rings: string[];
  origin: string;
  active: string | null;
  reduced: boolean;
  paused: boolean;
};

export default function CrossroadsScene(props: SceneProps) {
  return (
    <Canvas
      dpr={[1, 2]}
      frameloop={props.paused || props.reduced ? "demand" : "always"}
      camera={{ fov: 30, near: 0.1, far: 80, position: [0.3, 9, 9] }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      aria-hidden="true"
    >
      <Rig />
      <MapWorld {...props} />
    </Canvas>
  );
}

/** Frames the map for the canvas aspect: narrow canvases pull the camera back. */
function Rig() {
  const { camera, size } = useThree();
  useEffect(() => {
    const aspect = size.width / Math.max(1, size.height);
    // Keep the labelled extent (about 9 units wide, Lagos to Tashkent) inside the frame.
    const dist = Math.max(14.6, (14.6 * 1.45) / Math.max(aspect, 0.6));
    const target = new THREE.Vector3(0.15, 0, 1.45);
    const dir = new THREE.Vector3(0, 0.86, 0.6).normalize();
    camera.position.copy(target.clone().add(dir.multiplyScalar(dist)));
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

function useSignFont(): string | null {
  const [family, setFamily] = useState<string | null>(null);
  useEffect(() => {
    const raw = getComputedStyle(document.documentElement).getPropertyValue("--font-sign").trim();
    const fam = raw || "sans-serif";
    let alive = true;
    Promise.all([document.fonts.load(`600 48px ${fam}`), document.fonts.load(`700 48px ${fam}`)])
      .catch(() => undefined)
      .then(() => alive && setFamily(fam));
    return () => {
      alive = false;
    };
  }, []);
  return family;
}

function makeLabel(
  parts: { text: string; color: string; weight: number }[],
  family: string,
  px = 44,
): { texture: THREE.CanvasTexture; aspect: number } {
  const pad = px * 0.3;
  const gap = px * 0.35;
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const widths = parts.map((p) => {
    ctx.font = `${p.weight} ${px}px ${family}`;
    return ctx.measureText(p.text).width;
  });
  const w = Math.ceil(widths.reduce((a, b) => a + b, 0) + gap * (parts.length - 1) + pad * 2);
  const h = Math.ceil(px * 1.45);
  canvas.width = w;
  canvas.height = h;
  ctx.textBaseline = "middle";
  let x = pad;
  parts.forEach((p, i) => {
    ctx.font = `${p.weight} ${px}px ${family}`;
    // Ink halo keeps labels legible where they cross the yellow distance lines.
    ctx.lineJoin = "round";
    ctx.lineWidth = px * 0.22;
    ctx.strokeStyle = "rgba(17, 17, 17, 0.92)";
    ctx.strokeText(p.text, x, h / 2 + px * 0.04);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, x, h / 2 + px * 0.04);
    x += widths[i] + gap;
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { texture, aspect: w / h };
}

function anchorCenter(anchor: Anchor): [number, number] {
  switch (anchor) {
    case "l":
      return [1.04, 0.5];
    case "r":
      return [-0.04, 0.5];
    case "t":
      return [0.5, -0.25];
    case "b":
      return [0.5, 1.25];
  }
}

const dotVertex = /* glsl */ `
  uniform float uReveal;
  uniform float uSize;
  uniform float uPR;
  varying float vAlpha;
  varying float vFront;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float d = length(position.xz);
    float inside = smoothstep(uReveal, uReveal - 0.4, d);
    vFront = exp(-pow((d - uReveal) * 5.0, 2.0)) * step(0.05, uReveal) * (1.0 - step(6.4, uReveal));
    vAlpha = inside * smoothstep(6.05, 4.4, d);
    gl_PointSize = uSize * uPR * (1.0 + vFront * 0.9) * (10.0 / -mv.z);
  }
`;

const dotFragment = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uHot;
  varying float vAlpha;
  varying float vFront;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    if (dot(c, c) > 0.25) discard;
    vec3 col = mix(uColor, uHot, clamp(vFront, 0.0, 1.0));
    gl_FragColor = vec4(col, clamp(vAlpha * 0.78 + vFront * 0.7, 0.0, 1.0));
  }
`;

function MapWorld({ cities, rings, origin, active, reduced }: SceneProps) {
  const group = useRef<THREE.Group>(null);
  const pulse = useRef<THREE.Mesh>(null);
  const start = useRef<number | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const { gl, size, invalidate } = useThree();
  // Narrow canvases pull the camera back; grow labels so they stay legible.
  const ls = THREE.MathUtils.clamp(1.45 / (size.width / Math.max(1, size.height)), 1, 1.55);
  // On phones the list beside the map carries the distances; the map names fewer cities, larger.
  const compact = size.width < COMPACT_W;
  const cityScale = compact ? 2 : 1;
  const family = useSignFont();

  const dots = useMemo(() => {
    const src = data.points as number[];
    const n = src.length / 2;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = src[i * 2] * SCALE;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = -src[i * 2 + 1] * SCALE;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.ShaderMaterial({
      vertexShader: dotVertex,
      fragmentShader: dotFragment,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uReveal: { value: reduced ? 9 : 0 },
        uSize: { value: 5.2 },
        uPR: { value: Math.min(window.devicePixelRatio, 2) },
        uColor: { value: DOT },
        uHot: { value: SIGNAL },
      },
    });
    return { geo, mat };
  }, [reduced]);

  const ringLines = useMemo(
    () =>
      [1, 2, 3, 4, 5].map((r) => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 160; i++) {
          const a = (i / 160) * Math.PI * 2;
          pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
        }
        const geo = new THREE.BufferGeometry().setFromPoints(pts);
        const mat = new THREE.LineBasicMaterial({ color: RING, transparent: true, opacity: r === 3 ? 1 : 0.75 });
        return new THREE.Line(geo, mat);
      }),
    [],
  );

  const arcs = useMemo(
    () =>
      cities.map((c, i) => {
        const end = new THREE.Vector3(c.x * SCALE, 0, -c.y * SCALE);
        const d = end.length();
        const mid = end.clone().multiplyScalar(0.5);
        mid.y = 0.18 + d * 0.16;
        const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, 0), mid, end);
        const geo = new THREE.TubeGeometry(curve, 72, 0.011, 6, false);
        const mat = new THREE.MeshBasicMaterial({ color: SIGNAL, transparent: true, opacity: 0.9, depthWrite: false });
        const count = geo.index ? geo.index.count : 0;
        if (!reduced) geo.setDrawRange(0, 0);
        return { id: c.id, end, geo, mat, count, delay: 1.1 + i * 0.11 };
      }),
    [cities, reduced],
  );

  const labels = useMemo(() => {
    if (!family) return null;
    const cityLabels = cities.map((c) => {
      const { texture, aspect } = makeLabel(
        compact
          ? [{ text: c.label, color: LABEL_INK, weight: 600 }]
          : [
              { text: c.label, color: LABEL_INK, weight: 600 },
              { text: c.kmLabel, color: LABEL_MUTED, weight: 600 },
            ],
        family,
      );
      return { id: c.id, texture, aspect, anchor: c.anchor, pos: new THREE.Vector3(c.x * SCALE, 0.02, -c.y * SCALE) };
    });
    const originLabel = makeLabel([{ text: origin, color: "#ffd100", weight: 700 }], family, 52);
    const ringLabelTex = rings.map((r) => makeLabel([{ text: r, color: "#8c8c88", weight: 600 }], family, 36));
    return { cityLabels, originLabel, ringLabelTex };
  }, [family, cities, rings, origin, compact]);

  useEffect(() => {
    return () => {
      dots.geo.dispose();
      dots.mat.dispose();
    };
  }, [dots]);

  useEffect(() => {
    return () => {
      arcs.forEach((a) => {
        a.geo.dispose();
        a.mat.dispose();
      });
    };
  }, [arcs]);

  useEffect(() => {
    return () => {
      labels?.cityLabels.forEach((l) => l.texture.dispose());
      labels?.originLabel.texture.dispose();
      labels?.ringLabelTex.forEach((l) => l.texture.dispose());
    };
  }, [labels]);

  // In on-demand mode (reduced motion, or off screen) state changes must ask for a frame.
  useEffect(() => {
    invalidate();
  }, [active, labels, invalidate]);

  useEffect(() => {
    if (reduced) return;
    const el = gl.domElement.parentElement?.parentElement ?? gl.domElement;
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.current.x = (e.clientX - r.left) / r.width - 0.5;
      pointer.current.y = (e.clientY - r.top) / r.height - 0.5;
    };
    const onLeave = () => {
      pointer.current.x = 0;
      pointer.current.y = 0;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [gl, reduced]);

  useFrame((state) => {
    if (start.current === null) start.current = state.clock.elapsedTime;
    const t = state.clock.elapsedTime - start.current;

    if (!reduced) {
      // Radial reveal from the office outward: the one authored moment.
      dots.mat.uniforms.uReveal.value = Math.min(9, (t / 2.2) ** 1.4 * 6.6);
      for (const a of arcs) {
        const p = THREE.MathUtils.clamp((t - a.delay) / 0.9, 0, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        a.geo.setDrawRange(0, Math.floor((eased * a.count) / 6) * 6);
      }
      if (group.current) {
        const g = group.current;
        const targetY = Math.sin(t * 0.13) * 0.07 + pointer.current.x * 0.16;
        const targetX = pointer.current.y * 0.05;
        g.rotation.y += (targetY - g.rotation.y) * 0.05;
        g.rotation.x += (targetX - g.rotation.x) * 0.05;
      }
      if (pulse.current) {
        const k = (t % 2.6) / 2.6;
        pulse.current.scale.setScalar(1 + k * 3.2);
        (pulse.current.material as THREE.MeshBasicMaterial).opacity = 0.7 * (1 - k);
      }
    }

    for (const a of arcs) {
      const target = active === null ? 0.85 : active === a.id ? 1 : 0.16;
      a.mat.opacity = reduced ? target : a.mat.opacity + (target - a.mat.opacity) * 0.15;
    }
  });

  return (
    <group ref={group}>
      <points geometry={dots.geo} material={dots.mat} />
      {ringLines.map((line, i) => (
        <primitive key={i} object={line} />
      ))}

      {/* Origin: Fatih, İstanbul */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.004, 0]}>
        <planeGeometry args={[0.2, 0.2]} />
        <meshBasicMaterial color={SIGNAL} />
      </mesh>
      <mesh ref={pulse} rotation-x={-Math.PI / 2} position={[0, 0.003, 0]}>
        <ringGeometry args={[0.14, 0.17, 48]} />
        <meshBasicMaterial color={SIGNAL} transparent opacity={reduced ? 0 : 0.6} depthWrite={false} />
      </mesh>

      {arcs.map((a) => (
        <group key={a.id}>
          <mesh geometry={a.geo} material={a.mat} />
          <mesh position={[a.end.x, 0.005, a.end.z]} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[active === a.id ? 0.15 : 0.1, active === a.id ? 0.15 : 0.1]} />
            <meshBasicMaterial color={SIGNAL} transparent opacity={active === null || active === a.id ? 1 : 0.35} />
          </mesh>
        </group>
      ))}

      {labels && (
        <>
          <sprite
            position={compact ? [0, 0.05, -0.1] : [0, 0.05, 0.12]}
            // Compact: above the origin, clear of Cairo's label to the south.
            center={new THREE.Vector2(0.5, compact ? -0.2 : 1.15)}
            scale={[0.34 * ls * (compact ? 1.55 : 1) * labels.originLabel.aspect, 0.34 * ls * (compact ? 1.55 : 1), 1]}
            renderOrder={10}
          >
            <spriteMaterial map={labels.originLabel.texture} transparent depthTest={false} depthWrite={false} />
          </sprite>
          {labels.cityLabels.map((l) => {
            if (compact && active !== l.id && !COMPACT_CITIES.has(l.id)) return null;
            const [cx, cy] = anchorCenter(l.anchor);
            const h = (active === l.id ? 0.3 : 0.24) * ls * cityScale;
            const dim = active !== null && active !== l.id;
            return (
              <sprite
                key={l.id}
                position={l.pos}
                center={new THREE.Vector2(cx, cy)}
                scale={[h * l.aspect, h, 1]}
                renderOrder={11}
              >
                <spriteMaterial
                  map={l.texture}
                  transparent
                  opacity={dim ? 0.35 : 1}
                  depthTest={false}
                  depthWrite={false}
                />
              </sprite>
            );
          })}
          {!compact && labels.ringLabelTex.map((l, i) => {
            const r = i + 1;
            const a = -Math.PI / 4;
            return (
              <sprite
                key={i}
                position={[Math.cos(a) * r, 0.01, Math.sin(a) * r]}
                center={new THREE.Vector2(0.5, 0.5)}
                scale={[0.2 * ls * l.aspect, 0.2 * ls, 1]}
                renderOrder={9}
              >
                <spriteMaterial map={l.texture} transparent depthTest={false} depthWrite={false} />
              </sprite>
            );
          })}
        </>
      )}
    </group>
  );
}
