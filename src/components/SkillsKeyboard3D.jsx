import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, RoundedBox } from '@react-three/drei';

// 3 rows: 5 / 5 / 4 = 14 keys
const KEY_LAYOUT = [
  { row: 0, col: 0, colsInRow: 5 },
  { row: 0, col: 1, colsInRow: 5 },
  { row: 0, col: 2, colsInRow: 5 },
  { row: 0, col: 3, colsInRow: 5 },
  { row: 0, col: 4, colsInRow: 5 },
  { row: 1, col: 0, colsInRow: 5 },
  { row: 1, col: 1, colsInRow: 5 },
  { row: 1, col: 2, colsInRow: 5 },
  { row: 1, col: 3, colsInRow: 5 },
  { row: 1, col: 4, colsInRow: 5 },
  { row: 2, col: 0, colsInRow: 4 },
  { row: 2, col: 1, colsInRow: 4 },
  { row: 2, col: 2, colsInRow: 4 },
  { row: 2, col: 3, colsInRow: 4 },
];

const KEY_SPACING_X = 1.24;
const KEY_SPACING_Z = 1.24;

function createKeyLabelTexture({ keyLabel, name, isDark, isActive, accent }) {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const isCyan = accent === 'cyan';
  const accentHex = isDark
    ? isCyan
      ? '#22d3ee'
      : '#a78bfa'
    : isCyan
      ? '#0e7490'
      : '#6d28d9';

  // Surface tint
  ctx.fillStyle = isDark
    ? isActive
      ? '#162042'
      : '#101833'
    : isActive
      ? '#f0f9ff'
      : '#f8fafc';
  ctx.fillRect(0, 0, size, size);

  // Subtle top bevel highlight
  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.9)');
  grad.addColorStop(1, isDark ? 'rgba(0,0,0,0.18)' : 'rgba(15,23,42,0.05)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Inner accent border
  ctx.strokeStyle = isActive
    ? accentHex
    : isDark
      ? 'rgba(148,163,184,0.22)'
      : 'rgba(15,23,42,0.14)';
  ctx.lineWidth = isActive ? 10 : 4;
  ctx.strokeRect(14, 14, size - 28, size - 28);

  // Tiny corner LED dot
  ctx.beginPath();
  ctx.arc(size - 40, 42, isActive ? 10 : 7, 0, Math.PI * 2);
  ctx.fillStyle = isActive
    ? accentHex
    : isDark
      ? 'rgba(148,163,184,0.32)'
      : 'rgba(71,85,105,0.28)';
  ctx.fill();

  // Main keycap legend
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isActive ? accentHex : isDark ? '#e2e8f0' : '#0f172a';
  ctx.font = `700 ${keyLabel.length >= 3 ? 64 : 78}px "Space Grotesk", sans-serif`;
  ctx.fillText(keyLabel, size / 2, size * 0.44);

  // Subtle skill full name
  ctx.fillStyle = isDark ? 'rgba(226,232,240,0.68)' : 'rgba(15,23,42,0.66)';
  ctx.font = `600 ${name.length > 9 ? 22 : 25}px Inter, sans-serif`;
  ctx.fillText(name, size / 2, size * 0.77);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

function KeyCap({
  skill,
  position,
  isSelected,
  isHovered,
  isDark,
  reducedMotion,
  onHover,
  onUnhover,
  onSelect,
}) {
  const groupRef = useRef(null);
  const { invalidate } = useThree();
  const isActive = isSelected || isHovered;
  const isCyan = skill.accent === 'cyan';

  const accentColor = isDark
    ? isCyan
      ? '#22d3ee'
      : '#a78bfa'
    : isCyan
      ? '#0e7490'
      : '#6d28d9';

  const baseBodyColor = isDark
    ? isActive
      ? '#1a2548'
      : '#0f1730'
    : isActive
      ? '#e0f2fe'
      : '#e2e8f0';

  const labelTexture = useMemo(
    () =>
      createKeyLabelTexture({
        keyLabel: skill.keyLabel,
        name: skill.name,
        isDark,
        isActive,
        accent: skill.accent,
      }),
    [skill.keyLabel, skill.name, skill.accent, isDark, isActive]
  );

  useEffect(() => {
    return () => {
      if (labelTexture) labelTexture.dispose();
    };
  }, [labelTexture]);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetY = isHovered ? -0.11 : isSelected ? -0.065 : 0;
    if (reducedMotion) {
      groupRef.current.position.y = targetY;
      return;
    }
    const lerpFactor = Math.min(delta * 14, 1);
    const nextY = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, lerpFactor);
    groupRef.current.position.y = nextY;
    if (Math.abs(nextY - targetY) > 0.002) {
      invalidate();
    }
  });

  return (
    <group
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
        onHover(skill);
        invalidate();
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
        onUnhover();
        invalidate();
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(skill);
        invalidate();
      }}
    >
      {/* Switch socket well */}
      <mesh position={[0, -0.03, 0]} receiveShadow>
        <boxGeometry args={[1.08, 0.08, 1.08]} />
        <meshStandardMaterial
          color={isActive ? accentColor : isDark ? '#050816' : '#cbd5e1'}
          emissive={isActive ? accentColor : '#000000'}
          emissiveIntensity={isActive ? (isDark ? 0.9 : 0.35) : 0}
          roughness={0.5}
          metalness={0.2}
        />
      </mesh>

      {/* Moving keycap */}
      <group ref={groupRef}>
        <RoundedBox
          args={[1.02, 0.44, 1.02]}
          radius={0.09}
          smoothness={4}
          position={[0, 0.24, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color={baseBodyColor}
            roughness={isDark ? 0.38 : 0.32}
            metalness={isDark ? 0.32 : 0.14}
            emissive={isActive ? accentColor : '#000000'}
            emissiveIntensity={isActive ? (isDark ? 0.16 : 0.06) : 0}
          />
        </RoundedBox>

        {/* Crisp top legend plate */}
        <mesh position={[0, 0.464, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.84, 0.84]} />
          <meshStandardMaterial
            map={labelTexture}
            roughness={0.42}
            metalness={0.08}
            emissive={isActive ? accentColor : '#000000'}
            emissiveIntensity={isActive ? (isDark ? 0.12 : 0.03) : 0}
          />
        </mesh>
      </group>
    </group>
  );
}

function KeyboardDeck({
  skills,
  activeSkillId,
  hoveredId,
  isDark,
  reducedMotion,
  onHover,
  onUnhover,
  onSelect,
}) {
  const deckRef = useRef(null);
  const pointerTilt = useRef({ x: 0, y: 0 });
  const { invalidate } = useThree();

  useEffect(() => {
    if (reducedMotion) return undefined;
    const onMove = (e) => {
      pointerTilt.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTilt.current.y = (e.clientY / window.innerHeight) * 2 - 1;
      invalidate();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [reducedMotion, invalidate]);

  useFrame((state, delta) => {
    if (!deckRef.current) return;
    if (reducedMotion) {
      deckRef.current.rotation.x = 0.44;
      deckRef.current.rotation.y = -0.14;
      deckRef.current.position.y = 0;
      return;
    }

    const t = state.clock.elapsedTime;
    const targetRotX = 0.44 + pointerTilt.current.y * 0.08;
    const targetRotY = -0.14 + pointerTilt.current.x * 0.12;
    const targetFloatY = Math.sin(t * 0.9) * 0.05;

    const lerp = Math.min(delta * 5, 1);
    deckRef.current.rotation.x = THREE.MathUtils.lerp(
      deckRef.current.rotation.x,
      targetRotX,
      lerp
    );
    deckRef.current.rotation.y = THREE.MathUtils.lerp(
      deckRef.current.rotation.y,
      targetRotY,
      lerp
    );
    deckRef.current.position.y = THREE.MathUtils.lerp(
      deckRef.current.position.y,
      targetFloatY,
      lerp
    );
  });

  const positions = useMemo(
    () =>
      skills.map((_, i) => {
        const slot = KEY_LAYOUT[i] ?? { row: Math.floor(i / 5), col: i % 5, colsInRow: 5 };
        const xOffset = ((slot.colsInRow - 1) * KEY_SPACING_X) / 2;
        const x = slot.col * KEY_SPACING_X - xOffset;
        const z = (slot.row - 1) * KEY_SPACING_Z;
        return [x, 0.18, z];
      }),
    [skills]
  );

  return (
    <group ref={deckRef} rotation={[0.44, -0.14, 0]}>
      {/* Keyboard chassis */}
      <RoundedBox
        args={[6.75, 0.48, 4.35]}
        radius={0.18}
        smoothness={4}
        position={[0, -0.05, 0]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial
          color={isDark ? '#0a1024' : '#cbd5e1'}
          roughness={isDark ? 0.44 : 0.35}
          metalness={isDark ? 0.48 : 0.25}
        />
      </RoundedBox>

      {/* Recessed top switch plate */}
      <RoundedBox
        args={[6.3, 0.12, 3.92]}
        radius={0.08}
        smoothness={2}
        position={[0, 0.15, 0]}
        receiveShadow
      >
        <meshStandardMaterial
          color={isDark ? '#060a19' : '#94a3b8'}
          roughness={0.55}
          metalness={0.35}
        />
      </RoundedBox>

      {/* Cyan front edge glow strip */}
      <mesh position={[-1.5, -0.03, 2.18]}>
        <boxGeometry args={[3.0, 0.055, 0.04]} />
        <meshStandardMaterial
          color={isDark ? '#22d3ee' : '#0e7490'}
          emissive={isDark ? '#22d3ee' : '#0e7490'}
          emissiveIntensity={isDark ? 1.4 : 0.6}
          roughness={0.2}
        />
      </mesh>
      {/* Violet front edge glow strip */}
      <mesh position={[1.5, -0.03, 2.18]}>
        <boxGeometry args={[3.0, 0.055, 0.04]} />
        <meshStandardMaterial
          color={isDark ? '#a78bfa' : '#6d28d9'}
          emissive={isDark ? '#a78bfa' : '#6d28d9'}
          emissiveIntensity={isDark ? 1.4 : 0.6}
          roughness={0.2}
        />
      </mesh>

      {skills.map((skill, idx) => (
        <KeyCap
          key={skill.id}
          skill={skill}
          position={positions[idx]}
          isSelected={activeSkillId === skill.id}
          isHovered={hoveredId === skill.id}
          isDark={isDark}
          reducedMotion={reducedMotion}
          onHover={onHover}
          onUnhover={onUnhover}
          onSelect={onSelect}
        />
      ))}
    </group>
  );
}

function InvalidateOnStateChange({ isDark, activeSkillId, isPaused, reducedMotion }) {
  const { invalidate } = useThree();
  useEffect(() => {
    if (!isPaused) invalidate();
  }, [isDark, activeSkillId, isPaused, reducedMotion, invalidate]);
  return null;
}

export default function SkillsKeyboard3D({
  skills,
  activeSkillId,
  onSelect,
  isDark,
  reducedMotion,
  isPaused,
  onContextLost,
}) {
  const [hoveredId, setHoveredId] = useState(null);

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto';
    };
  }, []);

  const frameloop = isPaused ? 'never' : reducedMotion ? 'demand' : 'always';

  return (
    <div className="surface-card relative overflow-hidden rounded-2xl">
      <div className="h-[360px] w-full sm:h-[420px]">
        <Canvas
          shadows
          dpr={[1, 2]}
          frameloop={frameloop}
          camera={{ position: [0, 4.9, 6.2], fov: 36 }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'default',
          }}
          onCreated={({ gl }) => {
            const handleLost = (e) => {
              e.preventDefault();
              onContextLost?.();
            };
            gl.domElement.addEventListener('webglcontextlost', handleLost, false);
          }}
          aria-label="Interactive 3D skills keyboard"
        >
          <ambientLight intensity={isDark ? 0.55 : 0.95} />
          <directionalLight
            position={[4, 9, 5]}
            intensity={isDark ? 1.1 : 1.3}
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <pointLight
            position={[-4.5, 3, 2.5]}
            intensity={isDark ? 16 : 6}
            color="#22d3ee"
            distance={14}
          />
          <pointLight
            position={[4.5, 2.8, -1.5]}
            intensity={isDark ? 16 : 6}
            color="#a78bfa"
            distance={14}
          />

          <InvalidateOnStateChange
            isDark={isDark}
            activeSkillId={activeSkillId}
            isPaused={isPaused}
            reducedMotion={reducedMotion}
          />

          <KeyboardDeck
            skills={skills}
            activeSkillId={activeSkillId}
            hoveredId={hoveredId}
            isDark={isDark}
            reducedMotion={reducedMotion}
            onHover={(skill) => {
              setHoveredId(skill.id);
              onSelect(skill);
            }}
            onUnhover={() => setHoveredId(null)}
            onSelect={onSelect}
          />

          <ContactShadows
            position={[0, -1.35, 0]}
            opacity={isDark ? 0.42 : 0.2}
            scale={10}
            blur={2.4}
            far={4.5}
          />
        </Canvas>
      </div>

      {/* Subtle hint + accessible keyboard-navigable chips synced with 3D keys */}
      <div className="border-t border-line bg-canvas/40 px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Skill quick select">
          {skills.map((skill) => {
            const isActive = activeSkillId === skill.id;
            const isCyan = skill.accent === 'cyan';
            return (
              <button
                key={skill.id}
                type="button"
                onClick={() => onSelect(skill)}
                onFocus={() => onSelect(skill)}
                aria-pressed={isActive}
                className={`rounded-md border px-2 py-1 font-mono text-[11px] font-medium transition-colors ${
                  isActive
                    ? isCyan
                      ? 'border-cyanAccent text-cyanAccent'
                      : 'border-violetAccent text-violetAccent'
                    : 'border-line text-muted hover:text-ink'
                }`}
                style={
                  isActive
                    ? {
                        backgroundColor: isCyan
                          ? 'var(--accent-cyan-soft)'
                          : 'var(--accent-violet-soft)',
                      }
                    : undefined
                }
              >
                {skill.name}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
