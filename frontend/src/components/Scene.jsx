import { useRef, useState, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, PerspectiveCamera, Text, OrbitControls, Image, Stars, Sparkles, useTexture, useVideoTexture } from '@react-three/drei'
import * as THREE from 'three'

// Advanced Animated Box with Morphing
function Box({ position, color, text, speed = 1 }) {
  const mesh = useRef()
  const [hovered, setHover] = useState(false)

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.x += 0.01 * speed
      mesh.current.rotation.y += 0.01 * speed

      // Morphing effect on hover
      const targetScale = hovered ? 1.3 : 1
      mesh.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.1
      )
    }
  })

  return (
    <Float speed={2.5} rotationIntensity={1.5} floatIntensity={2.5}>
      <mesh
        position={position}
        ref={mesh}
        onPointerOver={() => setHover(true)}
        onPointerOut={() => setHover(false)}
      >
        <boxGeometry args={[1.5, 1.5, 1.5]} />
        <MeshDistortMaterial
          color={color}
          roughness={0.1}
          metalness={0.3}
          distort={hovered ? 0.5 : 0.2}
          speed={2}
        />
        <Text
          position={[0, 0, 0.76]}
          fontSize={0.5}
          color="white"
          font="https://fonts.gstatic.com/s/fredokaone/v14/qu6uOnS6mChado8Bpo2hvVsqp_eS.woff"
          outlineWidth={0.02}
          outlineColor="#000000"
        >
          {text}
        </Text>
      </mesh>
    </Float>
  )
}

// Animated Particles System
function ParticleField() {
  const particlesRef = useRef()
  const count = 500

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30
      pos[i * 3 + 1] = (Math.random() - 0.5) * 30
      pos[i * 3 + 2] = (Math.random() - 0.5) * 20
    }
    return pos
  }, [])

  useFrame((state) => {
    if (particlesRef.current) {
      particlesRef.current.rotation.y = state.clock.elapsedTime * 0.05
    }
  })

  return (
    <points ref={particlesRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color="#00C4CC"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  )
}

// Floating Geometric Shapes
function FloatingShape({ position, color, shape = 'torus' }) {
  const mesh = useRef()

  useFrame((state) => {
    if (mesh.current) {
      mesh.current.rotation.x = Math.sin(state.clock.elapsedTime) * 0.5
      mesh.current.rotation.y = Math.cos(state.clock.elapsedTime) * 0.5
    }
  })

  const geometries = {
    torus: <torusGeometry args={[0.5, 0.2, 16, 100]} />,
    octahedron: <octahedronGeometry args={[0.6, 0]} />,
    dodecahedron: <dodecahedronGeometry args={[0.5, 0]} />
  }

  return (
    <Float speed={3} rotationIntensity={2} floatIntensity={3}>
      <mesh ref={mesh} position={position}>
        {geometries[shape]}
        <meshStandardMaterial
          color={color}
          roughness={0.2}
          metalness={0.8}
          emissive={color}
          emissiveIntensity={0.2}
        />
      </mesh>
    </Float>
  )
}

// Basic Chroma Key Shader Material
const ChromaKeyMaterial = {
  uniforms: {
    texture1: { value: null },
    color: { value: new THREE.Color(0xffffff) }, // Default White for AI videos
    similarity: { value: 0.1 },
    smoothness: { value: 0.05 },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D texture1;
    uniform vec3 color;
    uniform float similarity;
    uniform float smoothness;
    varying vec2 vUv;
    void main() {
      vec4 texColor = texture2D(texture1, vUv);
      float d = length(texColor.rgb - color);
      float alpha = smoothstep(similarity, similarity + smoothness, d);
      gl_FragColor = vec4(texColor.rgb, texColor.a * alpha);
      // DEBUG: Show everything to verify video loads
      // if (gl_FragColor.a < 0.1) discard; 
    }
  `
}

function MascotVideo({ position, rotation }) {
  // Use drei's robust video texture loader
  const texture = useVideoTexture("/mascot-video.mp4", {
    unsuspend: 'canplay',
    muted: true,
    loop: true,
    start: true,
    crossOrigin: "Anonymous",
    playsInline: true
  })

  const shaderRef = useRef()

  useFrame(() => {
    if (shaderRef.current) {
      shaderRef.current.uniforms.texture1.value = texture
      // Important for color correctness in R3F v8+
      texture.colorSpace = THREE.SRGBColorSpace
    }
  })

  return (
    <group position={position} rotation={rotation}>
      {/* Elementos decorativos del escenario detras de la mascota */}
      <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
        <mesh position={[-1.2, 0.5, -0.5]} scale={0.5}>
          <coneGeometry args={[1, 2, 4]} />
          <meshStandardMaterial color="#FFD700" metalness={0.8} roughness={0.2} />
        </mesh>
      </Float>

      {/* Main Video Plane */}
      <mesh scale={[4.5, 3.375, 1]}> {/* 4:3 Aspect Ratio */}
        <planeGeometry args={[1, 1]} />
        <shaderMaterial
          ref={shaderRef}
          args={[ChromaKeyMaterial]}
          transparent
          uniforms-color-value={new THREE.Color(0xffffff)} // Target White
          uniforms-similarity-value={0.15} // Adjusted threshold
          uniforms-smoothness-value={0.05}
          side={THREE.DoubleSide}
          toneMapped={false} // Keep colors vivid
        />
      </mesh>

      {/* Elementos Superpuestos (Escenario) enfrente */}
      <Float speed={3} rotationIntensity={1.5} floatIntensity={0.8}>
        <mesh position={[1.6, -0.8, 0.8]} scale={0.3}>
          <dodecahedronGeometry />
          <meshStandardMaterial color="#FF5A5F" metalness={0.5} roughness={0.4} />
        </mesh>
      </Float>

      {/* Sparkles alrededor de la mascota */}
      <Sparkles count={30} scale={4} size={3} speed={0.6} opacity={0.8} color="#00C9FF" position={[0, 0, 0.2]} />
    </group>
  )
}

// Enhanced Cloud Platform with Animation
function CloudPlatform({ isMobile }) {
  const groupRef = useRef()

  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.5) * 0.2
    }
  })

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <group ref={groupRef} position={isMobile ? [0, -1.8, 0] : [3.5, -0.5, 0]}>
        {/* Base de la nube */}
        <mesh position={[0, -1.5, 0]}>
          <capsuleGeometry args={[0.8, 2, 4, 16]} />
          <MeshDistortMaterial
            color="#ffffff"
            emissive="#f0f7ff"
            emissiveIntensity={0.5}
            distort={0.2}
            speed={1}
          />
        </mesh>
        <mesh position={[0.5, -1.3, 0.3]}>
          <sphereGeometry args={[0.6, 32, 32]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-0.5, -1.3, -0.3]}>
          <sphereGeometry args={[0.6, 32, 32]} />
          <meshStandardMaterial color="#ffffff" />
        </mesh>

        {/* Video Mascot replacing static image */}
        <MascotVideo position={[0, 0.8, 0]} rotation={[0, 0, 0]} />
      </group>
    </Float>
  )
}

export default function Scene() {
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 1024

  return (
    <div className="canvas-container">
      <Canvas shadows dpr={[1, 2]} gl={{ antialias: true }}>
        <PerspectiveCamera
          makeDefault
          position={[0, 0, isMobile ? 8 : 5]}
          fov={isMobile ? 65 : 50}
        />

        {/* Lighting Setup */}
        <ambientLight intensity={0.4} />
        <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#00C4CC" />
        <pointLight position={[10, 5, 5]} intensity={0.3} color="#FF9A00" />

        {/* Starfield Background */}
        <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />

        {/* Particle System */}
        <ParticleField />

        {/* Sparkles for Magic Effect */}
        <Sparkles count={100} scale={10} size={2} speed={0.4} color="#FFD700" />

        {/* 3D Content Group - Main Letters */}
        <group position={isMobile ? [0, 2, 0] : [0, 0, 0]}>
          <Box position={isMobile ? [-1.5, 1, 0] : [2.5, 1.5, 0]} color="#FF5A5F" text="S" speed={1.2} />
          <Box position={isMobile ? [1.5, 1, 0] : [4.2, 0.2, 0]} color="#FFD700" text="O" speed={0.8} />
          <Box position={isMobile ? [-1.5, -1, 0] : [2.8, -1.8, 1]} color="#0084FF" text="U" speed={1.5} />
          <Box position={isMobile ? [1.5, -1, 0] : [5, 1.8, -1]} color="#00C4CC" text="L" speed={1.1} />
        </group>

        {/* Floating Geometric Shapes - Removed some to reduce clutter near mascot video */}
        {!isMobile && (
          <>
            <FloatingShape position={[-4, 2, -2]} color="#FF9A00" shape="torus" />
            <FloatingShape position={[6, 3, -4]} color="#00C4CC" shape="torus" />
          </>
        )}

        {/* Big background blobs for depth with enhanced distortion */}
        <Float speed={2} floatIntensity={0.8}>
          <mesh position={isMobile ? [0, -2, -10] : [-6, -1, -8]}>
            <sphereGeometry args={[isMobile ? 3 : 4, 32, 32]} />
            <MeshDistortMaterial
              color="#FF5A5F"
              speed={2}
              distort={0.6}
              opacity={0.25}
              transparent
            />
          </mesh>
        </Float>

        {!isMobile && (
          <Float speed={3} floatIntensity={0.6}>
            <mesh position={[8, 2, -10]}>
              <sphereGeometry args={[5, 32, 32]} />
              <MeshDistortMaterial
                color="#0084FF"
                speed={1.5}
                distort={0.4}
                opacity={0.2}
                transparent
              />
            </mesh>
          </Float>
        )}

        {/* Enhanced Cloud Platform with Mascot Video */}
        <CloudPlatform isMobile={isMobile} />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate
          autoRotateSpeed={0.5}
          maxPolarAngle={Math.PI / 2}
          minPolarAngle={Math.PI / 3}
        />
      </Canvas>
    </div>
  )
}
