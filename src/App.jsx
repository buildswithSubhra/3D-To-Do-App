import { useState, useRef, useMemo, useCallback, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, MeshDistortMaterial, RoundedBox } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlus, FiTrash2, FiCheck } from 'react-icons/fi';
import * as THREE from 'three';

/* ═══════════════════════════════════════════════════════
   GLOBAL MOUSE STATE
   ═══════════════════════════════════════════════════════ */

const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
const screenMouse = { x: 0, y: 0 };

if (typeof window !== 'undefined') {
  window.addEventListener('mousemove', (e) => {
    screenMouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    screenMouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    mouse.tx = screenMouse.x;
    mouse.ty = screenMouse.y;
  });
}

/* ═══════════════════════════════════════════════════════
   CAMERA PARALLAX — whole scene follows mouse
   ═══════════════════════════════════════════════════════ */

function CameraRig() {
  const { camera } = useThree();

  useFrame((_, delta) => {
    mouse.x = THREE.MathUtils.lerp(mouse.x, mouse.tx, delta * 4);
    mouse.y = THREE.MathUtils.lerp(mouse.y, mouse.ty, delta * 4);

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, mouse.x * 2.5, delta * 3);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, mouse.y * 1.8, delta * 3);
    camera.lookAt(0, 0, 0);
  });

  return null;
}

/* ═══════════════════════════════════════════════════════
   CLICK RIPPLE
   ═══════════════════════════════════════════════════════ */

function ClickRipple({ position }) {
  const ref = useRef();
  const s = useRef(0);
  const o = useRef(1);

  useFrame((_, delta) => {
    if (!ref.current) return;
    s.current += delta * 5;
    o.current -= delta * 2;
    ref.current.scale.setScalar(s.current);
    ref.current.material.opacity = Math.max(0, o.current);
  });

  return (
    <mesh ref={ref} position={position}>
      <ringGeometry args={[0.3, 0.38, 64]} />
      <meshBasicMaterial color="#a78bfa" transparent opacity={1} side={THREE.DoubleSide} />
    </mesh>
  );
}

/* ═══════════════════════════════════════════════════════
   FLOATING 3D SHAPES — each has depth-based mouse parallax
   ═══════════════════════════════════════════════════════ */

function FloatingOrb({ position, color, speed = 1, depth = 1 }) {
  const ref = useRef();
  const base = useRef(new THREE.Vector3(...position));
  const smoothPos = useRef(new THREE.Vector3(...position));

  useFrame((state, delta) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const targetX = base.current.x + Math.sin(t * speed) * 0.6 + mouse.x * depth * 1.8;
    const targetY = base.current.y + Math.cos(t * speed * 0.8) * 0.5 + mouse.y * depth * 1.2;
    const targetZ = base.current.z + mouse.x * mouse.y * depth * 0.5;

    smoothPos.current.x = THREE.MathUtils.lerp(smoothPos.current.x, targetX, delta * 3);
    smoothPos.current.y = THREE.MathUtils.lerp(smoothPos.current.y, targetY, delta * 3);
    smoothPos.current.z = THREE.MathUtils.lerp(smoothPos.current.z, targetZ, delta * 3);

    ref.current.position.copy(smoothPos.current);
    ref.current.rotation.x = t * 0.3 * speed;
    ref.current.rotation.y = t * 0.5 * speed;
  });

  return (
    <Float speed={speed * 1.5} rotationIntensity={0.3} floatIntensity={1.2}>
      <mesh ref={ref} position={position}>
        <sphereGeometry args={[1, 64, 64]} />
        <MeshDistortMaterial color={color} distort={0.4} speed={3} roughness={0.1} metalness={0.95} />
      </mesh>
    </Float>
  );
}

function FloatingTorus({ position, color, speed = 1, depth = 1 }) {
  const ref = useRef();
  const base = useRef(new THREE.Vector3(...position));
  const smoothPos = useRef(new THREE.Vector3(...position));

  useFrame((state, delta) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const targetX = base.current.x + Math.sin(t * speed * 0.7) * 0.7 + mouse.x * depth * 1.5;
    const targetY = base.current.y + Math.cos(t * speed) * 0.6 + mouse.y * depth * 1;
    const targetZ = base.current.z + (mouse.x + mouse.y) * depth * 0.4;

    smoothPos.current.x = THREE.MathUtils.lerp(smoothPos.current.x, targetX, delta * 3);
    smoothPos.current.y = THREE.MathUtils.lerp(smoothPos.current.y, targetY, delta * 3);
    smoothPos.current.z = THREE.MathUtils.lerp(smoothPos.current.z, targetZ, delta * 3);

    ref.current.position.copy(smoothPos.current);
    ref.current.rotation.x = t * 0.4 * speed;
    ref.current.rotation.z = t * 0.25 * speed;
  });

  return (
    <Float speed={speed * 1.2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={ref} position={position}>
        <torusGeometry args={[1, 0.35, 32, 64]} />
        <MeshDistortMaterial color={color} distort={0.35} speed={2.5} roughness={0.15} metalness={0.9} />
      </mesh>
    </Float>
  );
}

function FloatingOctahedron({ position, color, speed = 1, depth = 1 }) {
  const ref = useRef();
  const base = useRef(new THREE.Vector3(...position));
  const smoothPos = useRef(new THREE.Vector3(...position));

  useFrame((state, delta) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const targetX = base.current.x + Math.sin(t * speed * 1.2) * 0.5 + mouse.x * depth * 2;
    const targetY = base.current.y + Math.cos(t * speed * 0.9) * 0.4 + mouse.y * depth * 1.4;
    const targetZ = base.current.z + mouse.x * mouse.y * depth * 0.6;

    smoothPos.current.x = THREE.MathUtils.lerp(smoothPos.current.x, targetX, delta * 3);
    smoothPos.current.y = THREE.MathUtils.lerp(smoothPos.current.y, targetY, delta * 3);
    smoothPos.current.z = THREE.MathUtils.lerp(smoothPos.current.z, targetZ, delta * 3);

    ref.current.position.copy(smoothPos.current);
    ref.current.rotation.x = t * 0.5 * speed;
    ref.current.rotation.y = t * 0.35 * speed;
  });

  return (
    <Float speed={speed * 1.8} rotationIntensity={0.6} floatIntensity={1.8}>
      <mesh ref={ref} position={position}>
        <octahedronGeometry args={[1]} />
        <MeshDistortMaterial color={color} distort={0.45} speed={2} roughness={0.2} metalness={0.85} />
      </mesh>
    </Float>
  );
}

/* ═══════════════════════════════════════════════════════
   PARTICLE FIELD — drifts with mouse
   ═══════════════════════════════════════════════════════ */

function ParticleField() {
  const ref = useRef();
  const count = 500;

  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = [];
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 50;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 25 - 5;
      vel.push({
        x: (Math.random() - 0.5) * 0.008,
        y: (Math.random() - 0.5) * 0.008,
        z: (Math.random() - 0.5) * 0.004,
      });
    }
    return { positions: pos, velocities: vel };
  }, []);

  useFrame((state, delta) => {
    if (!ref.current) return;
    const arr = ref.current.geometry.attributes.position.array;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < count; i++) {
      arr[i * 3] += velocities[i].x + Math.sin(t + i * 0.1) * 0.001 + mouse.x * 0.005;
      arr[i * 3 + 1] += velocities[i].y + Math.cos(t * 0.7 + i * 0.1) * 0.001 + mouse.y * 0.003;
      arr[i * 3 + 2] += velocities[i].z;

      if (Math.abs(arr[i * 3]) > 25) velocities[i].x *= -1;
      if (Math.abs(arr[i * 3 + 1]) > 25) velocities[i].y *= -1;
      if (Math.abs(arr[i * 3 + 2]) > 15) velocities[i].z *= -1;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
    ref.current.rotation.y = t * 0.01;
    ref.current.rotation.x = mouse.y * 0.1;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.07} color="#7c3aed" transparent opacity={0.45} sizeAttenuation blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

/* ═══════════════════════════════════════════════════════
   TODO 3D SHELVES — appear with animation, follow mouse
   ═══════════════════════════════════════════════════════ */

function TodoShelf({ todo, index, total }) {
  const ref = useRef();
  const scaleRef = useRef(0);
  const color = todo.done ? '#22c55e' : '#7c3aed';
  const xPos = (index - (total - 1) / 2) * 1.4;

  useFrame((state, delta) => {
    if (!ref.current) return;
    scaleRef.current = THREE.MathUtils.lerp(scaleRef.current, 1, delta * 4);
    ref.current.scale.setScalar(scaleRef.current);
    ref.current.position.x = THREE.MathUtils.lerp(ref.current.position.x, xPos + mouse.x * 1.2, delta * 3);
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, mouse.y * 0.8, delta * 3);
    ref.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.5 + index) * 0.15 + mouse.x * 0.1;
    ref.current.rotation.x = mouse.y * 0.08;
  });

  return (
    <mesh ref={ref} position={[xPos, 0, -2]} scale={0}>
      <RoundedBox args={[1.2, 0.55, 0.3]} radius={0.08} smoothness={4}>
        <MeshDistortMaterial color={color} distort={0.2} speed={4} roughness={0.25} metalness={0.85} transparent opacity={0.88} />
      </RoundedBox>
    </mesh>
  );
}

function ShelvesGroup({ todos }) {
  return (
    <group position={[0, -2.8, -1]}>
      {todos.map((todo, i) => (
        <TodoShelf key={todo.id} todo={todo} index={i} total={todos.length} />
      ))}
    </group>
  );
}

/* ═══════════════════════════════════════════════════════
   MAIN 3D SCENE
   ═══════════════════════════════════════════════════════ */

function Scene3D({ todos }) {
  const [ripples, setRipples] = useState([]);

  const handleClick = useCallback((e) => {
    e.stopPropagation();
    const { point } = e;
    setRipples(prev => [...prev.slice(-6), { id: Date.now(), pos: [point.x, point.y, point.z] }]);
  }, []);

  useEffect(() => {
    if (ripples.length > 10) setRipples(prev => prev.slice(-10));
  }, [ripples]);

  return (
    <div className="fixed inset-0 z-0">
      <Canvas camera={{ position: [0, 0, 10], fov: 50 }} gl={{ antialias: true, alpha: true }} dpr={[1, 2]}>
        <color attach="background" args={['#0a0a12']} />
        <fog attach="fog" args={['#0a0a12', 10, 35]} />

        <ambientLight intensity={0.2} />
        <directionalLight position={[5, 5, 5]} intensity={1.5} color="#7c3aed" />
        <directionalLight position={[-5, -3, -5]} intensity={0.7} color="#a78bfa" />
        <pointLight position={[0, 0, 5]} intensity={2.5} color="#22c55e" distance={30} />
        <pointLight position={[-3, 3, -3]} intensity={1} color="#ec4899" distance={20} />

        <CameraRig />

        {/* Click plane */}
        <mesh position={[0, 0, -12]} onClick={handleClick}>
          <planeGeometry args={[120, 120]} />
          <meshBasicMaterial transparent opacity={0} />
        </mesh>

        {ripples.map(r => (
          <ClickRipple key={r.id} position={r.pos} />
        ))}

        {/* Shapes — depth controls mouse sensitivity */}
        <FloatingOrb position={[-5, 2.5, -6]} color="#7c3aed" speed={0.6} depth={1.5} />
        <FloatingOrb position={[5, -1.5, -8]} color="#a78bfa" speed={0.9} depth={1.2} />
        <FloatingOrb position={[0, 3.5, -12]} color="#22c55e" speed={0.4} depth={2.2} />

        <FloatingTorus position={[-4, -2.5, -7]} color="#ec4899" speed={0.8} depth={1.3} />
        <FloatingTorus position={[4.5, 2, -10]} color="#7c3aed" speed={0.55} depth={1.8} />

        <FloatingOctahedron position={[-3, 0.5, -5]} color="#22c55e" speed={0.7} depth={2} />
        <FloatingOctahedron position={[3, -3, -9]} color="#a78bfa" speed={1} depth={1.4} />
        <FloatingOctahedron position={[0, -1, -14]} color="#ec4899" speed={0.3} depth={2.5} />

        <ParticleField />
        <ShelvesGroup todos={todos} />
      </Canvas>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   TODO UI
   ═══════════════════════════════════════════════════════ */

let idCounter = 0;

function TodoItem({ todo, index, onToggle, onDelete }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.7, y: 30, rotateX: -20 }}
      animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
      exit={{ opacity: 0, scale: 0.5, y: -20, x: 50, transition: { duration: 0.25 } }}
      transition={{ type: 'spring', stiffness: 350, damping: 22, mass: 0.8 }}
      whileHover={{ scale: 1.03, y: -2, boxShadow: '0 8px 40px rgba(124,58,237,0.25)' }}
      whileTap={{ scale: 0.97 }}
      className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-colors duration-300 cursor-pointer group relative overflow-hidden ${
        todo.done
          ? 'bg-done/10 border-done/30'
          : 'bg-white/5 border-white/10 hover:border-accent/50'
      }`}
      onClick={() => onToggle(todo.id)}
    >
      <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${
        todo.done ? 'bg-gradient-to-r from-done/5 to-transparent' : 'bg-gradient-to-r from-accent/5 to-transparent'
      }`} />

      <div className="relative z-10 flex items-center gap-4 w-full">
        <motion.div
          whileTap={{ scale: 0.5, rotate: -360 }}
          className={`w-7 h-7 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all duration-300 ${
            todo.done ? 'border-done bg-done shadow-lg shadow-done/30' : 'border-white/30 group-hover:border-accent group-hover:shadow-lg group-hover:shadow-accent/20'
          }`}
        >
          <AnimatePresence>
            {todo.done && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 180 }}
                transition={{ type: 'spring', stiffness: 500, damping: 15 }}
              >
                <FiCheck size={14} className="text-white" strokeWidth={3} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <span className={`flex-1 text-[15px] font-medium transition-all duration-300 relative z-10 ${
          todo.done ? 'line-through text-gray-500' : 'text-gray-200'
        }`}>
          {todo.text}
        </span>

        <span className="text-[11px] text-gray-600 font-mono bg-white/5 px-2 py-0.5 rounded-md relative z-10">
          #{index + 1}
        </span>

        <motion.button
          whileHover={{ scale: 1.3, rotate: 90, color: '#ef4444' }}
          whileTap={{ scale: 0.7 }}
          onClick={(e) => { e.stopPropagation(); onDelete(todo.id); }}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-500 p-1 relative z-10"
        >
          <FiTrash2 size={16} />
        </motion.button>
      </div>
    </motion.div>
  );
}

export default function App() {
  const [todos, setTodos] = useState([
    { id: ++idCounter, text: 'Move your mouse — the whole scene follows', done: true },
    { id: ++idCounter, text: 'Click the background for ripples', done: false },
    { id: ++idCounter, text: 'Add tasks to build 3D shelves', done: false },
  ]);
  const [input, setInput] = useState('');

  const addTodo = () => {
    const text = input.trim();
    if (!text) return;
    setTodos(prev => [{ id: ++idCounter, text, done: false }, ...prev]);
    setInput('');
  };

  const toggleTodo = (id) => {
    setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  };

  const deleteTodo = (id) => {
    setTodos(prev => prev.filter(t => t.id !== id));
  };

  const doneCount = todos.filter(t => t.done).length;

  return (
    <>
      <Scene3D todos={todos} />

      <div className="relative z-10 min-h-screen flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-lg"
        >
          <motion.div className="text-center mb-8">
            <motion.h1
              initial={{ opacity: 0, y: -30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.6, type: 'spring', stiffness: 200 }}
              className="text-5xl md:text-6xl font-extrabold mb-3 tracking-tight"
            >
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-accent via-purple-400 to-done">
                3D Todo
              </span>
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.35 }}
              className="text-gray-500 text-sm"
            >
              {doneCount} of {todos.length} completed · {todos.length} shelves built
            </motion.p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.25, duration: 0.5 }}
            className="bg-surface/70 backdrop-blur-2xl border border-white/[0.08] rounded-3xl p-6 shadow-[0_20px_80px_rgba(124,58,237,0.12)]"
          >
            <div className="flex gap-3 mb-5">
              <motion.input
                whileFocus={{ scale: 1.02, borderColor: 'rgba(124,58,237,0.5)' }}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addTodo()}
                placeholder="Add a new task..."
                className="flex-1 px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-600 focus:outline-none focus:border-accent/50 transition-all text-[15px]"
              />
              <motion.button
                whileHover={{ scale: 1.08, boxShadow: '0 0 30px rgba(124,58,237,0.4)' }}
                whileTap={{ scale: 0.88, rotate: -10 }}
                onClick={addTodo}
                className="px-5 py-3.5 bg-gradient-to-br from-accent to-purple-600 rounded-xl text-white font-bold flex items-center gap-2 shadow-lg shadow-accent/20"
              >
                <FiPlus size={20} strokeWidth={2.5} />
              </motion.button>
            </div>

            <div className="mb-5">
              <div className="flex justify-between text-[11px] text-gray-600 mb-1.5 font-medium">
                <span>Progress</span>
                <span>{todos.length ? Math.round((doneCount / todos.length) * 100) : 0}%</span>
              </div>
              <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: todos.length ? `${(doneCount / todos.length) * 100}%` : '0%' }}
                  transition={{ type: 'spring', stiffness: 80, damping: 12 }}
                  className="h-full bg-gradient-to-r from-accent via-purple-400 to-done rounded-full relative"
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
                </motion.div>
              </div>
            </div>

            <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-5" />

            <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
              <AnimatePresence mode="popLayout">
                {todos.map((todo, i) => (
                  <TodoItem key={todo.id} todo={todo} index={i} onToggle={toggleTodo} onDelete={deleteTodo} />
                ))}
              </AnimatePresence>

              <AnimatePresence>
                {todos.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-14"
                  >
                    <motion.div
                      animate={{ y: [0, -8, 0] }}
                      transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                      className="text-4xl mb-3"
                    >
                      🫧
                    </motion.div>
                    <p className="text-gray-600 text-sm">No tasks yet. Add one to build a shelf!</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-center text-gray-700 text-xs mt-5"
          >
            Move your mouse — the entire 3D scene follows your cursor
          </motion.p>
        </motion.div>
      </div>
    </>
  );
}
