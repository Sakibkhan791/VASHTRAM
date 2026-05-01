import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Float, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

// 3D Shirt Component
function ShirtMesh({ mousePosition }) {
  const meshRef = useRef()
  const groupRef = useRef()

  // Gentle rotation animation
  useFrame((state) => {
    if (meshRef.current) {
      // Slow continuous rotation
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.15
      
      // Mouse parallax effect
      if (mousePosition.current) {
        meshRef.current.rotation.x = THREE.MathUtils.lerp(
          meshRef.current.rotation.x,
          mousePosition.current.y * 0.1,
          0.05
        )
        meshRef.current.rotation.z = THREE.MathUtils.lerp(
          meshRef.current.rotation.z,
          mousePosition.current.x * 0.05,
          0.05
        )
      }
    }
  })

  // Create shirt geometry using simple shapes
  const shirtGeometry = useMemo(() => {
    // Main body - rounded box
    const bodyGeo = new THREE.BoxGeometry(2.2, 3, 0.4, 4, 4, 2)
    
    // Modify vertices to create shirt shape
    const pos = bodyGeo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const z = pos.getZ(i)
      
      // Round the bottom
      if (y < -1) {
        const factor = (y + 1.5) / 0.5
        pos.setX(i, x * (0.9 + 0.1 * factor))
      }
      
      // Taper at shoulders
      if (y > 1) {
        pos.setX(i, x * 0.9)
      }
      
      // Create neckline
      if (y > 1.3 && Math.abs(x) < 0.5) {
        pos.setY(i, y - 0.3 * (0.5 - Math.abs(x)))
      }
    }
    
    bodyGeo.computeVertexNormals()
    return bodyGeo
  }, [])

  // Sleeves
  const leftSleeveGeo = useMemo(() => {
    const geo = new THREE.BoxGeometry(1, 1.5, 0.4, 2, 4, 2)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      
      // Taper sleeve
      if (y < -0.5) {
        pos.setX(i, x * 0.85)
      }
    }
    geo.computeVertexNormals()
    return geo
  }, [])

  const rightSleeveGeo = useMemo(() => leftSleeveGeo.clone(), [leftSleeveGeo])

  return (
    <Float
      speed={1.5}
      rotationIntensity={0.2}
      floatIntensity={0.3}
    >
      <group ref={groupRef}>
        {/* Main Shirt Body */}
        <mesh
          ref={meshRef}
          geometry={shirtGeometry}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial
            color="#1a1a1a"
            roughness={0.4}
            metalness={0.3}
            emissive="#D4AF37"
            emissiveIntensity={0.05}
          />
        </mesh>
        
        {/* Left Sleeve */}
        <mesh
          geometry={leftSleeveGeo}
          position={[-1.4, 0.8, 0]}
          rotation={[0, 0, 0.3]}
          castShadow
        >
          <meshStandardMaterial
            color="#1a1a1a"
            roughness={0.4}
            metalness={0.3}
            emissive="#D4AF37"
            emissiveIntensity={0.05}
          />
        </mesh>
        
        {/* Right Sleeve */}
        <mesh
          geometry={rightSleeveGeo}
          position={[1.4, 0.8, 0]}
          rotation={[0, 0, -0.3]}
          castShadow
        >
          <meshStandardMaterial
            color="#1a1a1a"
            roughness={0.4}
            metalness={0.3}
            emissive="#D4AF37"
            emissiveIntensity={0.05}
          />
        </mesh>

        {/* Gold Logo on Chest */}
        <mesh position={[0, 0.5, 0.22]}>
          <circleGeometry args={[0.25, 32]} />
          <meshStandardMaterial
            color="#D4AF37"
            roughness={0.2}
            metalness={0.8}
            emissive="#D4AF37"
            emissiveIntensity={0.3}
          />
        </mesh>
        
        {/* V letter on logo */}
        <mesh position={[-0.08, 0.5, 0.23]}>
          <boxGeometry args={[0.08, 0.2, 0.01]} />
          <meshStandardMaterial color="#000000" />
        </mesh>
        <mesh position={[0.08, 0.5, 0.23]}>
          <boxGeometry args={[0.08, 0.2, 0.01]} />
          <meshStandardMaterial color="#000000" />
        </mesh>
      </group>
    </Float>
  )
}

// Scene Component
function Scene({ mousePosition }) {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[5, 5, 5]}
        intensity={1.5}
        castShadow
        shadow-mapSize={1024}
      />
      <pointLight position={[-5, 5, 5]} intensity={0.8} color="#D4AF37" />
      <pointLight position={[5, -5, 5]} intensity={0.5} color="#ffffff" />
      
      <ShirtMesh mousePosition={mousePosition} />
      
      <ContactShadows
        position={[0, -2.5, 0]}
        opacity={0.4}
        scale={8}
        blur={2.5}
        far={4}
      />
      
      <Environment preset="city" />
    </>
  )
}

export default function Shirt3D({ mousePosition }) {
  return (
    <div className="w-full h-full min-h-[400px] md:min-h-[500px]">
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        dpr={[1, 2]}
        shadows
      >
        <Scene mousePosition={mousePosition} />
      </Canvas>
    </div>
  )
}
