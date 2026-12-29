import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { keyColor } from '../data/keyColors.js';
import { brandColor, skillIcons } from '../data/skillIcons.js';
import { playKey } from '../utils/sound.js';

const SPACING = 1.24;
const PER_ROW = 5;
const CAP_HEIGHT = 0.5;
const REST_Y = 0.42;
const PRESS_DEPTH = 0.17;
const DROP_HEIGHT = 4;
const DROP_SECONDS = 0.6;
const DROP_STAGGER = 0.08;

const palette = (isDark) => ({
  cyan: isDark ? '#22d3ee' : '#0891b2',
  violet: isDark ? '#a78bfa' : '#7c3aed',
  cap: isDark ? '#27315c' : '#ffffff',
  skirt: isDark ? '#0b1126' : '#c7d0e0',
  base: isDark ? '#161e40' : '#ddd6fe',
  plate: isDark ? '#070b1c' : '#c4b5fd',
  ink: isDark ? '#e2e8f0' : '#0f172a',
});

// Fall, then one small bounce. Returns height above the resting position.
function dropHeight(progress) {
  if (progress >= 1) return 0;
  if (progress < 0.7) return DROP_HEIGHT * (1 - (progress / 0.7) ** 2);
  return 0.22 * Math.sin(((progress - 0.7) / 0.3) * Math.PI);
}

// A rounded box that narrows towards the top, like a real keycap.
function createCapGeometry() {
  const geometry = new RoundedBoxGeometry(1.08, CAP_HEIGHT, 1.08, 4, 0.14);
  const position = geometry.attributes.position;
  const normal = geometry.attributes.normal;
  const taper = 0.16;
  const n = new THREE.Vector3();
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const scale = 1 - taper * (y / CAP_HEIGHT + 0.5);
    n.fromBufferAttribute(normal, i);
    n.set(n.x / scale, n.y + (taper / CAP_HEIGHT) * ((x * n.x + z * n.z) / scale), n.z / scale);
    n.normalize();
    position.setXYZ(i, x * scale, y, z * scale);
    normal.setXYZ(i, n.x, n.y, n.z);
  }
  return geometry;
}

function canvasTexture(size, draw) {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  draw(canvas.getContext('2d'), size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

// Soft rounded-square blob, used for both underglow and shadows.
function createBlobTexture() {
  return canvasTexture(128, (ctx, size) => {
    ctx.shadowColor = '#fff';
    ctx.shadowBlur = 26;
    ctx.shadowOffsetX = size;
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.roundRect(-size + 30, 30, size - 60, size - 60, 14);
    ctx.fill();
  });
}

function createLegendTexture(skill, isDark) {
  const icon = skillIcons[skill.id];
  const colors = palette(isDark);
  return canvasTexture(256, (ctx, size) => {
    const logo = isDark ? 134 : 116;
    if (!isDark) {
      ctx.fillStyle = 'rgba(255,255,255,0.94)';
      ctx.beginPath();
      ctx.roundRect(44, 52, 168, 168, 40);
      ctx.fill();
    }
    ctx.save();
    ctx.translate((size - logo) / 2, (size - logo) / 2 + 8);
    ctx.scale(logo / 24, logo / 24);
    ctx.fillStyle = brandColor(icon.hex, isDark) ?? colors.ink;
    ctx.fill(new Path2D(icon.path));
    ctx.restore();

    ctx.font = '600 36px "Bricolage Grotesque", system-ui, sans-serif';
    ctx.textBaseline = 'top';
    ctx.globalAlpha = isDark ? 0.55 : 0.85;
    ctx.fillStyle = colors.ink;
    ctx.fillText(icon.hotkey.toUpperCase(), 16, 12);
  });
}

function KeyCap({
  skill,
  index,
  position,
  geometry,
  blob,
  isDark,
  isActive,
  isPressed,
  reducedMotion,
  clock,
  onSelect,
  onTap,
  onHover,
}) {
  const dropRef = useRef(null);
  const pressRef = useRef(null);
  const capMaterial = useRef(null);
  const glowMaterial = useRef(null);
  const colors = palette(isDark);
  const accent = isDark ? colors[skill.accent] : keyColor(index);
  const capColor = useMemo(
    () => (isDark ? colors.cap : `#${new THREE.Color(accent).lerp(new THREE.Color('#ffffff'), 0.08).getHexString()}`),
    [isDark, accent, colors.cap]
  );

  const legend = useMemo(() => createLegendTexture(skill, isDark), [skill, isDark]);
  useEffect(() => () => legend.dispose(), [legend]);

  useFrame((_, delta) => {
    if (!dropRef.current) return;
    const progress = reducedMotion ? 1 : (clock.current - index * DROP_STAGGER) / DROP_SECONDS;
    dropRef.current.visible = progress > 0;
    dropRef.current.position.y = dropHeight(Math.max(progress, 0));

    const snap = reducedMotion ? 1 : 1 - Math.exp(-22 * Math.min(delta, 0.05));
    const targetY = REST_Y - (isPressed ? PRESS_DEPTH : 0);
    pressRef.current.position.y += (targetY - pressRef.current.position.y) * snap;

    const lit = isPressed ? 1 : isActive ? 0.6 : 0;
    const material = capMaterial.current;
    material.emissiveIntensity +=
      (lit * (isDark ? 0.22 : 0.14) - material.emissiveIntensity) * snap;
    const glow = glowMaterial.current;
    const resting = isDark ? 0.5 : 0.35;
    glow.opacity += (resting + lit * (1 - resting) - glow.opacity) * snap;
  });

  return (
    <group position={position}>
      <group ref={dropRef} visible={reducedMotion}>
        {/* Coloured underglow */}
        <mesh position={[0, 0.105, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1 + index}>
          <planeGeometry args={[1.65, 1.65]} />
          <meshBasicMaterial
            ref={glowMaterial}
            map={blob}
            color={accent}
            transparent
            opacity={0.5}
            depthWrite={false}
            toneMapped={false}
            blending={isDark ? THREE.AdditiveBlending : THREE.NormalBlending}
          />
        </mesh>

        <group ref={pressRef} position={[0, REST_Y, 0]}>
          <mesh geometry={geometry}>
            <meshStandardMaterial
              ref={capMaterial}
              color={capColor}
              emissive={accent}
              emissiveIntensity={0}
              roughness={0.45}
              metalness={0.08}
            />
          </mesh>
          <mesh position={[0, CAP_HEIGHT / 2 + 0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={40}>
            <planeGeometry args={[0.8, 0.8]} />
            <meshBasicMaterial map={legend} transparent depthWrite={false} toneMapped={false} />
          </mesh>
        </group>
      </group>

      {/* Fixed hit area, so a pressed key does not slip out from under the pointer */}
      <mesh
        position={[0, REST_Y, 0]}
        onPointerOver={(e) => {
          e.stopPropagation();
          if (e.pointerType !== 'mouse') return;
          document.body.style.cursor = 'pointer';
          onHover(skill.id);
          playKey({ soft: true });
          onSelect(skill);
        }}
        onPointerOut={(e) => {
          if (e.pointerType !== 'mouse') return;
          document.body.style.cursor = '';
          onHover(null);
        }}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(skill);
          onTap(skill.id);
        }}
      >
        <boxGeometry args={[SPACING, CAP_HEIGHT, SPACING]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  );
}

function Deck({
  skills,
  activeSkillId,
  pressed,
  isDark,
  reducedMotion,
  hasEntered,
  onSelect,
  onTap,
}) {
  const deckRef = useRef(null);
  const clock = useRef(0);
  const pointer = useRef({ x: 0, y: 0 });
  const [hoveredId, setHoveredId] = useState(null);
  const invalidate = useThree((s) => s.invalidate);
  const colors = palette(isDark);

  const rows = Math.ceil(skills.length / PER_ROW);
  const width = PER_ROW * SPACING + 0.5;
  const depth = rows * SPACING + 0.5;

  const positions = useMemo(
    () =>
      skills.map((_, i) => {
        const row = Math.floor(i / PER_ROW);
        const inRow = Math.min(PER_ROW, skills.length - row * PER_ROW);
        const x = ((i % PER_ROW) - (inRow - 1) / 2) * SPACING;
        return [x, 0, (row - (rows - 1) / 2) * SPACING];
      }),
    [skills, rows]
  );

  const geometries = useMemo(
    () => ({
      cap: createCapGeometry(),
      base: new RoundedBoxGeometry(width, 0.5, depth, 4, 0.22),
      plate: new RoundedBoxGeometry(width - 0.3, 0.1, depth - 0.3, 2, 0.05),
    }),
    [width, depth]
  );
  const blob = useMemo(createBlobTexture, []);
  useEffect(
    () => () => {
      Object.values(geometries).forEach((g) => g.dispose());
      blob.dispose();
    },
    [geometries, blob]
  );

  useEffect(() => {
    if (reducedMotion) return undefined;
    const onMove = (e) => {
      if (e.pointerType !== 'mouse') return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);

  const canvas = useThree((s) => s.gl.domElement);
  useEffect(() => {
    const release = () => {
      document.body.style.cursor = '';
      setHoveredId(null);
      invalidate();
    };
    canvas.addEventListener('pointerleave', release);
    window.addEventListener('scroll', release, { passive: true });
    window.addEventListener('blur', release);
    return () => {
      canvas.removeEventListener('pointerleave', release);
      window.removeEventListener('scroll', release);
      window.removeEventListener('blur', release);
    };
  }, [canvas, invalidate]);

  // With reduced motion the canvas only redraws on demand
  useEffect(() => {
    invalidate();
  }, [activeSkillId, pressed, isDark, reducedMotion, invalidate]);

  useFrame((state, delta) => {
    const step = Math.min(delta, 1 / 30);
    if (hasEntered) clock.current += step;

    const deck = deckRef.current;
    if (!deck || reducedMotion) return;
    const t = state.clock.elapsedTime;
    const ease = 1 - Math.exp(-4 * step);
    deck.rotation.x += (pointer.current.y * 0.09 + Math.sin(t * 0.7) * 0.015 - deck.rotation.x) * ease;
    deck.rotation.y += (-0.1 + pointer.current.x * 0.16 - deck.rotation.y) * ease;
    deck.position.y = Math.sin(t * 0.9) * 0.09;
  });

  return (
    <>
      {/* Shadow and coloured light spilled on the surface below */}
      {[
        { x: -1.9, color: colors.cyan, opacity: isDark ? 0.3 : 0.2 },
        { x: 1.9, color: colors.violet, opacity: isDark ? 0.3 : 0.2 },
        { x: 0, color: '#000000', opacity: isDark ? 0.55 : 0.18 },
      ].map((layer) => (
        <mesh key={layer.x} renderOrder={-1} position={[layer.x, -0.75, 0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[layer.x ? width : width * 1.45, depth * 1.6]} />
          <meshBasicMaterial
            map={blob}
            color={layer.color}
            transparent
            opacity={layer.opacity}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      ))}

      <group ref={deckRef} rotation={[0, -0.1, 0]}>
        <mesh geometry={geometries.base} position={[0, -0.2, 0]}>
          <meshStandardMaterial color={colors.base} roughness={0.4} metalness={0.35} />
        </mesh>
        <mesh geometry={geometries.plate} position={[0, 0.04, 0]}>
          <meshStandardMaterial color={colors.plate} roughness={0.6} metalness={0.2} />
        </mesh>
        {[
          { x: -width / 4, color: colors.cyan },
          { x: width / 4, color: colors.violet },
        ].map((strip) => (
          <mesh key={strip.x} position={[strip.x, -0.2, depth / 2 + 0.005]}>
            <boxGeometry args={[width / 2 - 0.3, 0.07, 0.02]} />
            <meshBasicMaterial color={strip.color} toneMapped={false} />
          </mesh>
        ))}

        {skills.map((skill, i) => (
          <KeyCap
            key={skill.id}
            skill={skill}
            index={i}
            position={positions[i]}
            geometry={geometries.cap}
            blob={blob}
            isDark={isDark}
            isActive={activeSkillId === skill.id}
            isPressed={pressed.has(skill.id) || hoveredId === skill.id}
            reducedMotion={reducedMotion}
            clock={clock}
            onSelect={onSelect}
            onTap={onTap}
            onHover={(id) => {
              setHoveredId(id);
              invalidate();
            }}
          />
        ))}
      </group>
    </>
  );
}

// Builds the shaders while the section is still off screen, so the drop-in does not stutter.
function Warmup() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    gl.compile(scene, camera);
  }, [gl, scene, camera]);
  return null;
}

// Moves the camera back far enough for the whole board to fit any aspect ratio.
function FitCamera() {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const halfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const aspect = size.width / size.height;
    const distance = Math.max(5.3 / (2 * halfFov), 7.6 / (2 * halfFov * aspect));
    const elevation = THREE.MathUtils.degToRad(53);
    camera.position.set(0, Math.sin(elevation) * distance, Math.cos(elevation) * distance);
    camera.lookAt(0, -0.1, 0);
    camera.updateProjectionMatrix();
    invalidate();
  }, [camera, size, invalidate]);

  return null;
}

export default function SkillsKeyboard3D({ isPaused, onContextLost, ...deckProps }) {
  const { isDark, reducedMotion } = deckProps;

  useEffect(
    () => () => {
      document.body.style.cursor = '';
    },
    []
  );

  return (
    <Canvas
      dpr={1}
      frameloop={isPaused ? 'never' : reducedMotion ? 'demand' : 'always'}
      camera={{ fov: 30 }}
      gl={{ antialias: true, alpha: true }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', (e) => {
          e.preventDefault();
          // Ignore the deliberate context loss that follows unmounting
          if (gl.domElement.isConnected) onContextLost();
        });
      }}
      role="img"
      aria-label="Interactive 3D keyboard of skills"
    >
      <FitCamera />
      <Warmup />
      <hemisphereLight args={['#ffffff', isDark ? '#1e1b4b' : '#94a3b8', isDark ? 1.3 : 2]} />
      <directionalLight position={[3, 8, 5]} intensity={isDark ? 1.4 : 1.2} />
      <directionalLight position={[-6, 3, 2]} intensity={0.9} color="#22d3ee" />
      <directionalLight position={[6, 2, -3]} intensity={1.1} color="#a78bfa" />
      <Deck {...deckProps} />
    </Canvas>
  );
}
