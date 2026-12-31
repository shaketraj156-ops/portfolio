import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, Volume2 } from 'lucide-react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { keyColor } from '../data/keyColors.js';
import { skillIcons } from '../data/skillIcons.js';
import { playKey } from '../utils/sound.js';

// Original robot mascot, built entirely from basic 3D shapes.

const ORBIT_IDS = ['react', 'python', 'javascript', 'cpp', 'nodejs', 'supabase'];
const CONFETTI = 70;
const INTRO_AUDIO_SRC = `${import.meta.env.BASE_URL}audio/intro.mp3`;
const HAS_INTRO_AUDIO = typeof __HAS_INTRO_AUDIO__ !== 'undefined' ? __HAS_INTRO_AUDIO__ : false;
const WAVE_RINGS = 3;
const DOUBLE_CLICK_MS = 350;

let sharedIntroAudio = null;
function getIntroAudio() {
  if (typeof window === 'undefined' || !HAS_INTRO_AUDIO) return null;
  if (!sharedIntroAudio) {
    sharedIntroAudio = new Audio(INTRO_AUDIO_SRC);
    sharedIntroAudio.preload = 'auto';
    sharedIntroAudio.load();
  }
  return sharedIntroAudio;
}

if (typeof window !== 'undefined' && HAS_INTRO_AUDIO) {
  getIntroAudio();
}

const { damp, clamp } = THREE.MathUtils;

// Overshoots a little before settling, for the entrance.
const easeOutBack = (t) => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

// Soft studio reflections without downloading an image.
function Reflections() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const generator = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = generator.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.35;
    return () => {
      scene.environment = null;
      target.dispose();
      generator.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Rounded({ size, radius, color, children, ...props }) {
  const geometry = useMemo(() => new RoundedBoxGeometry(...size, 5, radius), [...size, radius]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <mesh geometry={geometry} {...props}>
      <meshStandardMaterial color={color} roughness={0.22} metalness={0.08} />
      {children}
    </mesh>
  );
}

function Glow({ color }) {
  return <meshBasicMaterial color={color} toneMapped={false} />;
}

function SoundWaves({ input }) {
  const waves = useRef([]);

  useFrame(() => {
    const { clock: t, speaking } = input.current;
    waves.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.visible = speaking;
      if (!speaking) return;
      const side = i < WAVE_RINGS ? -1 : 1;
      const idx = i % WAVE_RINGS;
      const phase = (t * 1.4 + idx / WAVE_RINGS) % 1;
      const scale = 0.55 + phase * 1.05;
      mesh.position.x = side * (1.28 + phase * 0.65);
      mesh.scale.setScalar(scale);
      mesh.material.opacity = (1 - phase) * 0.9;
    });
  });

  return Array.from({ length: WAVE_RINGS * 2 }, (_, i) => {
    const side = i < WAVE_RINGS ? -1 : 1;
    return (
      <mesh
        key={i}
        ref={(node) => (waves.current[i] = node)}
        position={[side * 1.35, 0, 0.05]}
        rotation={[0, 0, side === 1 ? -Math.PI / 2 : Math.PI / 2]}
        visible={false}
      >
        <torusGeometry args={[0.42, 0.04, 10, 24, Math.PI]} />
        <meshBasicMaterial
          color={side === 1 ? '#22d3ee' : '#f472b6'}
          transparent
          opacity={0}
          toneMapped={false}
          depthWrite={false}
        />
      </mesh>
    );
  });
}

function Robot({ isDark, input }) {
  const root = useRef(null);
  const head = useRef(null);
  const eyes = useRef(null);
  const mouth = useRef(null);
  const antenna = useRef(null);
  const wave = useRef(null);
  const rest = useRef(null);
  const shell = isDark ? '#c4b5fd' : '#f8fafc';

  useFrame((_, delta) => {
    const { clock: t, pointer, spin, speaking } = input.current;
    const enter = clamp(t / 0.9, 0, 1);
    const jump = Math.sin(clamp(spin, 0, 1) * Math.PI);
    const talkBounce = speaking ? Math.abs(Math.sin(t * 7.5)) * 0.14 : 0;

    root.current.visible = t > 0;
    root.current.scale.setScalar(Math.max(0.001, easeOutBack(enter)));
    root.current.position.y = Math.sin(t * 1.6) * 0.1 + jump * 0.55 + talkBounce;
    root.current.rotation.y = damp(root.current.rotation.y - input.current.turn, pointer.x * 0.25, 5, delta);
    input.current.turn = spin < 1 ? spin * spin * (3 - 2 * spin) * Math.PI * 2 : 0;
    root.current.rotation.y += input.current.turn;

    const headNod = speaking ? Math.sin(t * 8.2) * 0.065 : 0;
    head.current.rotation.y = damp(head.current.rotation.y, pointer.x * 0.45, 6, delta);
    head.current.rotation.x = damp(head.current.rotation.x, -pointer.y * 0.3 + headNod, 6, delta);
    head.current.rotation.z = speaking ? Math.sin(t * 3.4) * 0.08 : Math.sin(t * 0.8) * 0.05;

    eyes.current.position.x = damp(eyes.current.position.x, pointer.x * 0.12, 10, delta);
    eyes.current.position.y = damp(eyes.current.position.y, pointer.y * 0.08, 10, delta);
    const blink = t % 3.7 < 0.14 ? 0.12 : 1;
    eyes.current.scale.y = damp(eyes.current.scale.y, blink, 30, delta);

    const talkOpen = speaking
      ? 1 + Math.abs(Math.sin(t * 13) * 0.7 + Math.sin(t * 21) * 0.3) * 1.05
      : 1;
    mouth.current.scale.y = damp(mouth.current.scale.y, talkOpen, 22, delta);
    mouth.current.scale.x = damp(
      mouth.current.scale.x,
      speaking ? 0.92 + Math.sin(t * 10) * 0.14 : 1,
      20,
      delta
    );

    const antennaPulse = speaking ? 1.15 + Math.sin(t * 12) * 0.2 : 1;
    antenna.current.scale.setScalar(damp(antenna.current.scale.x, antennaPulse, 16, delta));

    // waves hello every few seconds, or gestures happily while talking
    const waving = speaking || (t % 6 < 2.2 && t > 1);
    wave.current.position.y = damp(wave.current.position.y, waving ? 0.25 : -0.85, 6, delta);
    wave.current.rotation.z = waving ? Math.sin(t * (speaking ? 8.5 : 11)) * 0.45 : 0;
    rest.current.position.y = -0.85 + Math.sin(t * (speaking ? 5.5 : 2.2)) * (speaking ? 0.11 : 0.07);
  });

  return (
    <group ref={root}>
      <group ref={head} position={[0, 0.55, 0]}>
        <Rounded size={[2, 1.6, 1.4]} radius={0.55} color={shell} />
        <Rounded size={[1.56, 1.08, 0.2]} radius={0.1} color="#1e1b4b" position={[0, -0.02, 0.66]} />
        <group position={[0, 0, 0.775]}>
          <group ref={eyes}>
            {[-0.33, 0.33].map((x) => (
              <mesh key={x} position={[x, 0.1, 0]} rotation={[0, 0, 0]} scale={[1, 1.3, 0.4]}>
                <sphereGeometry args={[0.14, 24, 24]} />
                <Glow color="#67e8f9" />
              </mesh>
            ))}
          </group>
          <mesh ref={mouth} position={[0, -0.2, 0]} rotation={[0, 0, Math.PI]}>
            <torusGeometry args={[0.17, 0.035, 12, 32, Math.PI]} />
            <Glow color="#f9a8d4" />
          </mesh>
        </group>

        {/* headphones */}
        <mesh position={[0, 0.02, 0]}>
          <torusGeometry args={[1.08, 0.09, 16, 48, Math.PI]} />
          <meshStandardMaterial color="#7c3aed" roughness={0.25} />
        </mesh>
        {[-1.08, 1.08].map((x) => (
          <mesh key={x} position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.36, 0.36, 0.3, 32]} />
            <meshStandardMaterial color="#ec4899" roughness={0.22} />
          </mesh>
        ))}

        <SoundWaves input={input} />

        <mesh position={[0, 1.22, 0]}>
          <cylinderGeometry args={[0.035, 0.035, 0.35, 12]} />
          <meshStandardMaterial color="#7c3aed" />
        </mesh>
        <mesh ref={antenna} position={[0, 1.47, 0]}>
          <sphereGeometry args={[0.14, 24, 24]} />
          <Glow color="#fbbf24" />
        </mesh>
      </group>

      {/* body */}
      <Rounded size={[1.35, 1.05, 1]} radius={0.42} color={shell} position={[0, -0.95, 0]} />
      <Rounded size={[0.7, 0.42, 0.12]} radius={0.05} color="#22d3ee" position={[0, -0.92, 0.48]} />
      {[-0.18, 0, 0.18].map((x, i) => (
        <mesh key={x} position={[x, -0.92, 0.56]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <Glow color={['#f472b6', '#fbbf24', '#ffffff'][i]} />
        </mesh>
      ))}

      {/* floating hands */}
      <group ref={wave} position={[1.12, -0.85, 0.2]}>
        <Rounded size={[0.38, 0.46, 0.34]} radius={0.16} color="#a78bfa" position={[0, 0.1, 0]} />
      </group>
      <group ref={rest} position={[-1.12, -0.85, 0.2]}>
        <Rounded size={[0.38, 0.46, 0.34]} radius={0.16} color="#a78bfa" />
      </group>

      {/* hover rings */}
      {[
        { y: -1.75, r: 0.55, color: '#22d3ee' },
        { y: -2.05, r: 0.34, color: '#f472b6' },
      ].map((ring) => (
        <mesh key={ring.y} position={[0, ring.y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[ring.r, 0.055, 12, 48]} />
          <Glow color={ring.color} />
        </mesh>
      ))}
    </group>
  );
}

function logoTexture(id) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.translate(14, 14);
  ctx.scale(100 / 24, 100 / 24);
  ctx.fillStyle = '#fff';
  ctx.fill(new Path2D(skillIcons[id].path));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function OrbitKeys({ input }) {
  const keys = useRef([]);
  const textures = useMemo(() => ORBIT_IDS.map(logoTexture), []);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  useFrame(() => {
    const { clock: t, spin } = input.current;
    const push = Math.sin(clamp(spin, 0, 1) * Math.PI) * 0.25;
    keys.current.forEach((key, i) => {
      const enter = clamp((t - 0.5 - i * 0.12) / 0.7, 0, 1);
      const a = t * 0.45 + (i / ORBIT_IDS.length) * Math.PI * 2;
      const r = (2.45 + push) * (1 + (1 - enter) * 1.5);
      key.visible = enter > 0;
      key.scale.setScalar(Math.max(0.001, easeOutBack(enter)));
      key.position.set(Math.cos(a) * r, -Math.sin(a) * 0.95 - 0.35 + Math.sin(t * 2 + i) * 0.08, Math.sin(a) * 1.9);
      key.rotation.set(Math.sin(t + i) * 0.18, -Math.cos(a) * 0.45, Math.sin(t * 0.7 + i * 2) * 0.14);
    });
  });

  return ORBIT_IDS.map((id, i) => (
    <group key={id} ref={(node) => (keys.current[i] = node)} visible={false}>
      <Rounded size={[0.66, 0.66, 0.32]} radius={0.14} color={keyColor(i)} />
      <mesh position={[0, 0, 0.166]}>
        <planeGeometry args={[0.46, 0.46]} />
        <meshBasicMaterial map={textures[i]} transparent toneMapped={false} />
      </mesh>
    </group>
  ));
}

function Confetti({ input }) {
  const mesh = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const bits = useMemo(
    () =>
      Array.from({ length: CONFETTI }, () => ({
        velocity: new THREE.Vector3().randomDirection().multiplyScalar(2.5 + Math.random() * 3),
        spin: Math.random() * 10,
      })),
    []
  );

  useEffect(() => {
    const color = new THREE.Color();
    bits.forEach((_, i) => mesh.current.setColorAt(i, color.set(keyColor(i))));
    mesh.current.instanceColor.needsUpdate = true;
  }, [bits]);

  useFrame(() => {
    const age = input.current.burst;
    mesh.current.visible = age < 1.2;
    if (!mesh.current.visible) return;
    const size = Math.max(0, 1 - age / 1.2);
    bits.forEach((bit, i) => {
      dummy.position.copy(bit.velocity).multiplyScalar(age);
      dummy.position.y -= 3 * age * age;
      dummy.rotation.set(age * bit.spin, age * bit.spin * 0.7, 0);
      dummy.scale.setScalar(size);
      dummy.updateMatrix();
      mesh.current.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[null, null, CONFETTI]} frustumCulled={false}>
      <boxGeometry args={[0.16, 0.16, 0.05]} />
      <meshBasicMaterial toneMapped={false} />
    </instancedMesh>
  );
}

function Scene({ isDark, isSpeaking, interactTick }) {
  const gl = useThree((s) => s.gl);
  const input = useRef({
    clock: 0,
    spin: 1,
    turn: 0,
    burst: 9,
    speaking: false,
    pointer: { x: 0, y: 0 },
  });

  useEffect(() => {
    input.current.speaking = isSpeaking;
  }, [isSpeaking]);

  useEffect(() => {
    if (interactTick === 0) return;
    if (input.current.spin < 1) return;
    input.current.spin = 0;
    input.current.burst = 0;
  }, [interactTick]);

  useEffect(() => {
    const onMove = (e) => {
      const rect = gl.domElement.getBoundingClientRect();
      input.current.pointer.x = clamp((e.clientX - rect.left - rect.width / 2) / rect.width, -1, 1);
      input.current.pointer.y = clamp(-(e.clientY - rect.top - rect.height / 2) / rect.height, -1, 1);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
    };
  }, [gl]);

  useFrame((_, delta) => {
    // wait for the intro to finish so the entrance is seen
    if (document.querySelector('[aria-label="Welcome intro animation"]')) return;
    const step = Math.min(delta, 1 / 30);
    input.current.clock += step;
    input.current.spin = Math.min(1, input.current.spin + step / 0.9);
    input.current.burst += step;
  });

  return (
    <>
      <Reflections />
      <hemisphereLight args={['#ffffff', '#a78bfa', isDark ? 0.4 : 0.6]} />
      <directionalLight position={[3, 5, 6]} intensity={1.1} />
      <directionalLight position={[-5, 1, 2]} intensity={1.2} color="#22d3ee" />
      <directionalLight position={[5, -2, 1]} intensity={1.2} color="#f472b6" />
      <Robot isDark={isDark} input={input} />
      <OrbitKeys input={input} />
      <Confetti input={input} />
    </>
  );
}

export default function HeroScene3D({ isDark, isPaused, onContextLost }) {
  const [hasClicked, setHasClicked] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interactTick, setInteractTick] = useState(0);

  const audioRef = useRef(null);
  const wantPlayRef = useRef(false);
  const lastClickRef = useRef(0);

  const stopAudio = useCallback(() => {
    wantPlayRef.current = false;
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      try {
        audio.currentTime = 0;
      } catch {
        // ignore seek errors if metadata is not loaded
      }
    }
    setIsLoading(false);
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    const audio = getIntroAudio();
    if (!audio) return undefined;
    audioRef.current = audio;

    const onPlaying = () => {
      if (!wantPlayRef.current) {
        audio.pause();
        return;
      }
      setIsLoading(false);
      setIsSpeaking(true);
      setInteractTick((n) => n + 1);
    };

    const onWaiting = () => {
      if (wantPlayRef.current) setIsLoading(true);
    };

    const onPause = () => {
      setIsSpeaking(false);
      if (!wantPlayRef.current) setIsLoading(false);
    };

    const onEnded = () => {
      wantPlayRef.current = false;
      setIsLoading(false);
      setIsSpeaking(false);
      try {
        audio.currentTime = 0;
      } catch {
        // ignore
      }
    };

    const onError = () => {
      wantPlayRef.current = false;
      setIsLoading(false);
      setIsSpeaking(false);
      console.error('Robot intro audio failed to load:', audio.error);
    };

    audio.addEventListener('playing', onPlaying);
    audio.addEventListener('waiting', onWaiting);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('error', onError);

    return () => {
      wantPlayRef.current = false;
      audio.pause();
      audio.removeEventListener('playing', onPlaying);
      audio.removeEventListener('waiting', onWaiting);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('error', onError);
    };
  }, []);

  const handleToggle = useCallback(() => {
    const now = Date.now();
    if (now - lastClickRef.current < DOUBLE_CLICK_MS) return;
    lastClickRef.current = now;

    const audio = audioRef.current || getIntroAudio();
    if (!audio) {
      setHasClicked(true);
      setInteractTick((n) => n + 1);
      playKey();
      return;
    }

    if ((!audio.paused && !audio.ended) || wantPlayRef.current) {
      stopAudio();
      return;
    }

    if (audio.error) {
      audio.load();
    } else if (audio.ended || audio.currentTime > 0) {
      try {
        audio.currentTime = 0;
      } catch {
        // ignore seek errors before metadata is loaded
      }
    }

    wantPlayRef.current = true;
    const playPromise = audio.play();

    setHasClicked(true);
    if (audio.readyState < 3) {
      setIsLoading(true);
    }

    if (playPromise && typeof playPromise.then === 'function') {
      playPromise.catch((err) => {
        if (err?.name === 'AbortError' && !wantPlayRef.current) return;
        wantPlayRef.current = false;
        setIsLoading(false);
        setIsSpeaking(false);
        console.error('Robot intro audio failed to play:', err);
      });
    }
  }, [stopAudio]);

  return (
    <div className="relative h-full w-full">
      <Canvas
        dpr={1}
        frameloop={isPaused ? 'never' : 'always'}
        camera={{ position: [0, 0, 10], fov: 35 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl }) => {
          // keeps the candy colours true; the default curve washes them out
          gl.toneMapping = THREE.NeutralToneMapping;
          gl.domElement.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            if (gl.domElement.isConnected) onContextLost();
          });
        }}
        aria-hidden="true"
      >
        <Scene isDark={isDark} isSpeaking={isSpeaking} interactTick={interactTick} />
      </Canvas>

      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={isSpeaking}
        aria-busy={isLoading}
        aria-label={
          isLoading
            ? "Loading voice introduction from Shaket's robot assistant"
            : isSpeaking
              ? "Stop voice introduction from Shaket's robot assistant"
              : "Play voice introduction from Shaket's robot assistant"
        }
        className="absolute inset-0 z-10 h-full w-full cursor-pointer touch-manipulation rounded-3xl bg-transparent focus-visible:rounded-3xl"
      />

      {!hasClicked && (
        <div
          className="robot-hint pointer-events-none absolute bottom-2 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-1.5 font-display text-xs font-bold tracking-wide sm:bottom-3 sm:px-4 sm:py-2 sm:text-[13px]"
          aria-hidden="true"
        >
          <span className="robot-hint-icon relative z-10 flex h-5 w-5 items-center justify-center rounded-full bg-white/90 text-[#1e1b4b] shadow-sm sm:h-6 sm:w-6">
            <Volume2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" strokeWidth={2.5} />
          </span>
          <span className="relative z-10">Click me</span>
        </div>
      )}

      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute bottom-2 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-surface/95 px-3.5 py-1.5 text-xs font-semibold text-ink shadow-md backdrop-blur-sm sm:bottom-3"
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin text-cyanAccent" aria-hidden="true" />
          <span>Loading audio…</span>
        </div>
      )}
    </div>
  );
}
