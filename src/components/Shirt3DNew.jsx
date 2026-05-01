import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, ContactShadows, useTexture } from '@react-three/drei'
import * as THREE from 'three'

// 3D Shirt with Image Texture
function ShirtMeshWithImage({ mousePosition, imageUrl }) {
  const meshRef = useRef()
  const groupRef = useRef()

  // Load texture
  const texture = useTexture(imageUrl)
  
  // Configure texture
  useMemo(() => {
    if (texture) {
      texture.wrapS = THREE.ClampToEdgeWrapping
      texture.wrapT = THREE.ClampToEdgeWrapping
      texture.flipY = false
    }
  }, [texture])

  // Gentle rotation animation
  useFrame((state) => {
    if (meshRef.current) {
      // Slow continuous rotation
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.1
      
      // Mouse parallax effect
      if (mousePosition?.current) {
        meshRef.current.rotation.x = THREE.MathUtils.lerp(
          meshRef.current.rotation.x,
          mousePosition.current.y * 0.05,
          0.05
        )
        meshRef.current.rotation.z = THREE.MathUtils.lerp(
          meshRef.current.rotation.z,
          mousePosition.current.x * 0.03,
          0.05
        )
      }
    }
  })

  // Create shirt geometry - simple box with rounded edges
  const shirtGeometry = useMemo(() => {
    const geometry = new THREE.BoxGeometry(2, 2.5, 0.3, 4, 4, 1)
    return geometry
  }, [])

  return (
    <Float
      speed={1.5}
      rotationIntensity={0.1}
      floatIntensity={0.2}
    >
      <group ref={groupRef}>
        {/* Main Shirt with Image */}
        <mesh
          ref={meshRef}
          geometry={shirtGeometry}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            map={texture}
            roughness={0.6}
            metalness={0.1}
            side={THREE.DoubleSide}
          />
        </mesh>

        {/* Decorative glow ring */}
        <mesh position={[0, 0, -0.5]} rotation={[0, 0, 0]}>
          <ringGeometry args={[1.5, 1.6, 64]} />
          <meshBasicMaterial color="#D4AF37" transparent opacity={0.3} />
        </mesh>
      </group>
    </Float>
  )
}

// Scene Component
function Scene({ mousePosition, imageUrl }) {
  return (
    <>
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={1}
        castShadow
        shadow-mapSize={1024}
      />
      <pointLight position={[-5, 5, 5]} intensity={0.5} color="#D4AF37" />
      <pointLight position={[5, -5, 5]} intensity={0.3} color="#ffffff" />
      
      <ShirtMeshWithImage mousePosition={mousePosition} imageUrl={imageUrl} />
      
      <ContactShadows
        position={[0, -1.8, 0]}
        opacity={0.4}
        scale={6}
        blur={2.5}
        far={4}
      />
    </>
  )
}

export default function Shirt3DNew({ mousePosition, imageUrl = '/model-shirt.png' }) {
  return (
    <div className="w-full h-full min-h-[400px] md:min-h-[500px]">
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
        shadows
      >
        <Scene mousePosition={mousePosition} imageUrl={imageUrl} />
      </Canvas>
    </div>
  )
}
