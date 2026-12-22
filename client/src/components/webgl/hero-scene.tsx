"use client";

import { ContactShadows, Float, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef, useState } from "react";
import { MathUtils, PerspectiveCamera, type Group } from "three";

/**
 * Home hero 3D scene: a small turf court with a basketball hoop, a slide, a swing
 * and a bouncing ball, in brand colours. Built from simple shapes (no model files);
 * swap in the client's own models later. Decorative only: the hero text carries
 * the message, so the canvas is hidden from screen readers.
 */

type Palette = Record<"blue" | "green" | "red" | "yellow" | "ink" | "white" | "line", string>;

/** Brand colours from the CSS tokens (src/styles/globals.css), so there is one source. */
function readPalette(): Palette {
  const css = getComputedStyle(document.documentElement);
  const v = (name: string) => css.getPropertyValue(`--gp-${name}`).trim();
  return {
    blue: v("blue"),
    green: v("green"),
    red: v("red"),
    yellow: v("yellow"),
    ink: v("ink"),
    white: v("white"),
    line: v("line"),
  };
}

function Line({
  position,
  size,
  color,
}: {
  position: [number, number, number];
  size: [number, number];
  color: string;
}) {
  return (
    <mesh position={position} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={size} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

function Court({ c }: { c: Palette }) {
  const y = 0.161; // just above the turf
  return (
    <group>
      <RoundedBox args={[6.4, 0.3, 4.2]} radius={0.12} smoothness={4} position={[0, 0, 0]}>
        <meshStandardMaterial color={c.green} roughness={0.9} />
      </RoundedBox>
      {/* Court markings */}
      <Line position={[0, y, -1.8]} size={[5.8, 0.05]} color={c.white} />
      <Line position={[0, y, 1.8]} size={[5.8, 0.05]} color={c.white} />
      <Line position={[-2.9, y, 0]} size={[0.05, 3.65]} color={c.white} />
      <Line position={[2.9, y, 0]} size={[0.05, 3.65]} color={c.white} />
      <Line position={[0, y, 0]} size={[0.05, 3.65]} color={c.white} />
      <mesh position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.55, 0.6, 48]} />
        <meshStandardMaterial color={c.white} />
      </mesh>
    </group>
  );
}

function Hoop({ c }: { c: Palette }) {
  return (
    <group position={[2.55, 0.15, 0]}>
      <mesh position={[0.25, 1.1, 0]}>
        <cylinderGeometry args={[0.05, 0.05, 2.2, 16]} />
        <meshStandardMaterial color={c.ink} />
      </mesh>
      <mesh position={[0.1, 2.05, 0]}>
        <boxGeometry args={[0.06, 0.7, 1.1]} />
        <meshStandardMaterial color={c.white} />
      </mesh>
      <mesh position={[0.05, 1.95, 0]}>
        <boxGeometry args={[0.07, 0.28, 0.4]} />
        <meshStandardMaterial color={c.red} />
      </mesh>
      <mesh position={[-0.2, 1.8, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.22, 0.025, 12, 32]} />
        <meshStandardMaterial color={c.red} />
      </mesh>
    </group>
  );
}

function Slide({ c }: { c: Palette }) {
  return (
    <group position={[-2.1, 0.15, -1.1]} rotation={[0, Math.PI / 2, 0]}>
      {/* Platform and posts */}
      <mesh position={[0, 1.1, 0]}>
        <boxGeometry args={[0.7, 0.08, 0.7]} />
        <meshStandardMaterial color={c.blue} />
      </mesh>
      {[-0.3, 0.3].flatMap((x) =>
        [-0.3, 0.3].map((z) => (
          <mesh key={`${x}${z}`} position={[x, 0.55, z]}>
            <cylinderGeometry args={[0.04, 0.04, 1.1, 12]} />
            <meshStandardMaterial color={c.red} />
          </mesh>
        )),
      )}
      {/* Roof */}
      <mesh position={[0, 1.75, 0]}>
        <coneGeometry args={[0.6, 0.5, 4]} />
        <meshStandardMaterial color={c.red} />
      </mesh>
      {[-0.3, 0.3].map((x) => (
        <mesh key={x} position={[x, 1.32, 0.3]}>
          <cylinderGeometry args={[0.03, 0.03, 0.5, 8]} />
          <meshStandardMaterial color={c.red} />
        </mesh>
      ))}
      {/* Chute */}
      <mesh position={[0, 0.58, 1.05]} rotation={[0.72, 0, 0]}>
        <boxGeometry args={[0.55, 0.06, 1.5]} />
        <meshStandardMaterial color={c.yellow} />
      </mesh>
    </group>
  );
}

function Swing({ c }: { c: Palette }) {
  const seat = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (seat.current) seat.current.rotation.z = Math.sin(clock.elapsedTime * 1.6) * 0.35;
  });
  return (
    <group position={[-1.4, 0.15, 1.25]}>
      {[-0.7, 0.7].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.7, 0.25]} rotation={[-0.35, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.5, 10]} />
            <meshStandardMaterial color={c.blue} />
          </mesh>
          <mesh position={[0, 0.7, -0.25]} rotation={[0.35, 0, 0]}>
            <cylinderGeometry args={[0.04, 0.04, 1.5, 10]} />
            <meshStandardMaterial color={c.blue} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 1.4, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.045, 1.5, 10]} />
        <meshStandardMaterial color={c.blue} />
      </mesh>
      <group ref={seat} position={[0, 1.4, 0]}>
        {[-0.18, 0.18].map((x) => (
          <mesh key={x} position={[x, -0.45, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.9, 6]} />
            <meshStandardMaterial color={c.ink} />
          </mesh>
        ))}
        <mesh position={[0, -0.9, 0]}>
          <boxGeometry args={[0.45, 0.05, 0.2]} />
          <meshStandardMaterial color={c.yellow} />
        </mesh>
      </group>
    </group>
  );
}

function Ball({ c }: { c: Palette }) {
  const ball = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!ball.current) return;
    const t = clock.elapsedTime * 2.4;
    ball.current.position.y = 0.37 + Math.abs(Math.sin(t)) * 0.9;
    ball.current.rotation.x = t;
  });
  return (
    <group ref={ball} position={[1.1, 0.37, 0.6]}>
      <mesh>
        <sphereGeometry args={[0.22, 32, 32]} />
        <meshStandardMaterial color={c.red} roughness={0.6} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.222, 0.012, 8, 40]} />
        <meshStandardMaterial color={c.ink} />
      </mesh>
    </group>
  );
}

/** Keeps the whole court in view, however narrow or wide the hero is. */
function FitCamera() {
  const get = useThree((state) => state.get);
  const aspect = useThree((state) => state.size.width / state.size.height);
  useLayoutEffect(() => {
    const { camera, invalidate } = get();
    if (!(camera instanceof PerspectiveCamera)) return;
    // The scene fits a 34 degree view at 4:3; narrower boxes need a taller view.
    const half = Math.tan(MathUtils.degToRad(17)) * Math.max(1, 4 / 3 / aspect);
    camera.fov = MathUtils.radToDeg(2 * Math.atan(half));
    camera.updateProjectionMatrix();
    invalidate();
  }, [aspect, get]);
  return null;
}

/** Slow turn, plus a small tilt toward the pointer. */
function Turntable({ children }: { children: React.ReactNode }) {
  const group = useRef<Group>(null);
  useFrame(({ clock, pointer }, delta) => {
    const g = group.current;
    if (!g) return;
    const targetY = Math.sin(clock.elapsedTime * 0.25) * 0.5 + pointer.x * 0.25;
    const targetX = -pointer.y * 0.08;
    const k = Math.min(1, delta * 3);
    g.rotation.y += (targetY - g.rotation.y) * k;
    g.rotation.x += (targetX - g.rotation.x) * k;
  });
  return <group ref={group}>{children}</group>;
}

export default function HeroScene({
  active,
  onReady,
}: {
  /** False while the hero is off screen: the scene stops drawing. */
  active: boolean;
  onReady: () => void;
}) {
  const [c] = useState(readPalette);
  return (
    <Canvas
      aria-hidden
      frameloop={active ? "always" : "never"}
      dpr={[1, 1.75]}
      camera={{ position: [6.5, 5.2, 7.5], fov: 32 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      onCreated={({ camera }) => {
        camera.lookAt(0, 0.6, 0);
        onReady();
      }}
    >
      <FitCamera />
      <ambientLight intensity={1.1} />
      <directionalLight position={[5, 8, 4]} intensity={1.6} />
      <directionalLight position={[-6, 4, -3]} intensity={0.4} color={c.yellow} />
      <Turntable>
        <Float speed={1.2} rotationIntensity={0.08} floatIntensity={0.25}>
          <Court c={c} />
          <Hoop c={c} />
          <Slide c={c} />
          <Swing c={c} />
          <Ball c={c} />
        </Float>
      </Turntable>
      <ContactShadows position={[0, -0.6, 0]} opacity={0.35} scale={12} blur={2.4} far={3} />
    </Canvas>
  );
}
