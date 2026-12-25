import { useRef, useState, useEffect } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { useVideoTexture, Float, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

// Shader de Chroma Key VERDE (Estándar de Oro)
const GreenKeyMaterial = {
    uniforms: {
        texture1: { value: null },
        color: { value: new THREE.Color(0x00ff00) }, // Verde Chroma
        similarity: { value: 0.2 }, // Tolerancia media, muy efectiva en verde puro
        smoothness: { value: 0.1 },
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
      
      // Lógica Correctora: Borde Negro SOLO en la transición de transparencia
      // El pañuelo es verde sólido (alpha ~ 1.0), así que lo excluimos de esta corrección
      // Solo afectamos los bordes suavizados (0.2 < alpha < 0.8)
      if (alpha > 0.2 && alpha < 0.85) {
          // Si es un borde de transición y tiene tinte verde, lo hacemos negro
          if (texColor.g > texColor.r && texColor.g > texColor.b) {
             texColor.rgb = vec3(0.0); // Borde Negro
             alpha = 0.9; // Hacemos el borde más visible
          }
      }

      gl_FragColor = vec4(texColor.rgb, texColor.a * alpha);
    }
  `
}

function SoccerVideo() {
    // Video 16:9
    const texture = useVideoTexture("/mascot-wave-green.mp4", {
        unsuspend: 'canplay',
        muted: true,
        loop: true,
        start: true,
        crossOrigin: "Anonymous",
        playsInline: true,
    })

    // Force play on mount to ensure video starts without needing resize
    useEffect(() => {
        if (texture.image instanceof HTMLVideoElement) {
            texture.image.play().catch(e => console.log("Video auto-play blocked or failed:", e))
        }
    }, [texture])

    const shaderRef = useRef()

    useFrame(() => {
        if (shaderRef.current) {
            shaderRef.current.uniforms.texture1.value = texture
            texture.colorSpace = THREE.SRGBColorSpace
        }
    })

    // Ajuste final: Completo en pantalla y sin verde
    return (
        <Float speed={2} rotationIntensity={0.1} floatIntensity={0.2}>
            <mesh scale={[4.5, 3.6, 1]} position={[0, -0.2, 0]}>
                <planeGeometry args={[1, 1]} />
                <shaderMaterial
                    ref={shaderRef}
                    args={[GreenKeyMaterial]}
                    transparent
                    side={THREE.DoubleSide}
                    toneMapped={false}
                    uniforms-color-value={new THREE.Color(0x00ff00)}
                    uniforms-similarity-value={0.35} // Keying agresivo para eliminar todo verde
                    uniforms-smoothness-value={0.1}
                />
            </mesh>
        </Float>
    )
}

export default function MascotSoccerCanvas() {
    return (
        // La altura se maneja ahora desde el contenedor padre de forma responsive
        <div style={{ width: '100%', height: '100%' }}>
            <Canvas
                camera={{ position: [0, 0, 6], fov: 45 }} // Cámara alejada para ENCUADRE COMPLETO (FIT)
                gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true }}
                dpr={[1, 2]}
                onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
            >
                <ambientLight intensity={1.3} />
                <SoccerVideo />
                <ContactShadows position={[0, -2.1, 0]} opacity={0.4} scale={10} blur={2.5} far={4} color="#000000" />
            </Canvas>
        </div>
    )
}
