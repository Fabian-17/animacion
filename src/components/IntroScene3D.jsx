import React, { useRef, useEffect, useState, useCallback, Suspense, useMemo } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom, SSAO, ToneMapping } from "@react-three/postprocessing";
import { Text3D, Center, useMatcapTexture } from "@react-three/drei";
import * as THREE from "three";
import TestModel from "./TestModel";

function useKeyboard() {
  const keys = useRef({});
  useEffect(() => {
    const down = (e) => {
      keys.current[e.key.toLowerCase()] = true;
      if (["arrowup", "arrowdown", "arrowleft", "arrowright", " ", "w", "a", "s", "d"].includes(e.key.toLowerCase())) {
        e.preventDefault();
      }
    };
    const up = (e) => {
      keys.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);
  return keys;
}

function DustParticle({ particle, onRemove }) {
  const meshRef = useRef();
  
  useFrame(() => {
    if (meshRef.current) {
      particle.life -= 1;
      particle.opacity *= 0.95;
      particle.y += 0.01;
      
      meshRef.current.position.y = particle.y;
      meshRef.current.material.opacity = particle.opacity;
      meshRef.current.scale.setScalar(1 + (30 - particle.life) * 0.02);
      
      if (particle.life <= 0) {
        onRemove(particle.id);
      }
    }
  });
  
  return (
    <mesh ref={meshRef} position={[particle.x, particle.y, particle.z]}>
      <sphereGeometry args={[0.02, 6, 4]} />
      <meshBasicMaterial color="#8a8a8a" transparent opacity={particle.opacity} />
    </mesh>
  );
}

function Character3D({ positionRef, rotationRef }) {
  const groupRef = useRef();
  const headRef = useRef();
  const neckRef = useRef();
  const torsoRef = useRef();
  const leftShoulderRef = useRef();
  const rightShoulderRef = useRef();
  const leftArmRef = useRef();
  const rightArmRef = useRef();
  const leftForearmRef = useRef();
  const rightForearmRef = useRef();
  const leftHandRef = useRef();
  const rightHandRef = useRef();
  const hipsRef = useRef();
  const leftThighRef = useRef();
  const rightThighRef = useRef();
  const leftCalfRef = useRef();
  const rightCalfRef = useRef();
  const leftFootRef = useRef();
  const rightFootRef = useRef();
  
  const prevPosition = useRef([0, 0, 0]);
  const isMoving = useRef(false);
  const walkTime = useRef(0);
  
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.set(...positionRef.current);
      groupRef.current.rotation.set(...rotationRef.current);
    }
    
    const currentPos = positionRef.current;
    const dx = currentPos[0] - prevPosition.current[0];
    const dz = currentPos[2] - prevPosition.current[2];
    const speed = Math.sqrt(dx * dx + dz * dz);
    
    isMoving.current = speed > 0.001;
    
    if (isMoving.current) {
      walkTime.current += 0.15;
    } else {
      walkTime.current *= 0.9;
    }
    
    const time = state.clock.elapsedTime;
    const walk = walkTime.current;
    
    // Animaciones complejas del esqueleto
    if (headRef.current && neckRef.current) {
      if (isMoving.current) {
        headRef.current.rotation.x = Math.sin(walk * 2) * 0.05;
        headRef.current.rotation.z = Math.sin(walk * 1.5) * 0.03;
        neckRef.current.rotation.x = Math.sin(walk * 2) * 0.02;
      } else {
        headRef.current.rotation.x = Math.sin(time * 0.8) * 0.01;
        headRef.current.rotation.z = Math.sin(time * 0.6) * 0.005;
        neckRef.current.rotation.x = 0;
      }
    }
    
    if (torsoRef.current) {
      if (isMoving.current) {
        torsoRef.current.position.y = Math.sin(walk * 2) * 0.02;
        torsoRef.current.rotation.z = Math.sin(walk * 1.5) * 0.02;
        torsoRef.current.rotation.y = Math.sin(walk * 1) * 0.01;
      } else {
        torsoRef.current.position.y = Math.sin(time * 1.2) * 0.005;
        torsoRef.current.rotation.z = 0;
        torsoRef.current.rotation.y = 0;
      }
    }
    
    if (leftArmRef.current && rightArmRef.current) {
      if (isMoving.current) {
        const armSwing = Math.sin(walk) * 0.8;
        leftArmRef.current.rotation.x = armSwing;
        rightArmRef.current.rotation.x = -armSwing;
        
        leftShoulderRef.current.rotation.z = -0.2 + Math.sin(walk * 0.5) * 0.1;
        rightShoulderRef.current.rotation.z = 0.2 - Math.sin(walk * 0.5) * 0.1;
        
        leftForearmRef.current.rotation.x = Math.max(0, Math.sin(walk + Math.PI/3)) * 0.6;
        rightForearmRef.current.rotation.x = Math.max(0, -Math.sin(walk + Math.PI/3)) * 0.6;
      } else {
        leftArmRef.current.rotation.x = Math.sin(time * 1.1) * 0.05;
        rightArmRef.current.rotation.x = Math.sin(time * 1.1 + Math.PI) * 0.05;
        leftShoulderRef.current.rotation.z = -0.1;
        rightShoulderRef.current.rotation.z = 0.1;
        leftForearmRef.current.rotation.x = 0.1;
        rightForearmRef.current.rotation.x = 0.1;
      }
    }
    
    if (leftThighRef.current && rightThighRef.current) {
      if (isMoving.current) {
        const legSwing = Math.sin(walk) * 0.6;
        leftThighRef.current.rotation.x = legSwing;
        rightThighRef.current.rotation.x = -legSwing;
        
        leftCalfRef.current.rotation.x = Math.max(0, Math.sin(walk)) * 1.2;
        rightCalfRef.current.rotation.x = Math.max(0, -Math.sin(walk)) * 1.2;
        
        leftFootRef.current.rotation.x = -Math.max(0, Math.sin(walk)) * 0.3;
        rightFootRef.current.rotation.x = -Math.max(0, -Math.sin(walk)) * 0.3;
        
        hipsRef.current.rotation.y = Math.sin(walk * 2) * 0.05;
      } else {
        leftThighRef.current.rotation.x = 0;
        rightThighRef.current.rotation.x = 0;
        leftCalfRef.current.rotation.x = 0;
        rightCalfRef.current.rotation.x = 0;
        leftFootRef.current.rotation.x = 0;
        rightFootRef.current.rotation.x = 0;
        hipsRef.current.rotation.y = 0;
      }
    }
    
    prevPosition.current = [...currentPos];
  });

  return (
    <group ref={groupRef} scale={1.2}>
      <group ref={hipsRef} position={[0, 0.8, 0]}>
        
        <group ref={torsoRef} position={[0, 0.6, 0]}>
          {/* Torso mejorado */}
          <mesh castShadow>
            <boxGeometry args={[0.55, 0.9, 0.35]} />
            <meshStandardMaterial 
              color="#1e3a8a" 
              roughness={0.3} 
              metalness={0.1}
              normalScale={[0.2, 0.2]}
            />
          </mesh>
          
          {/* Detalles de la camiseta */}
          <mesh position={[0, 0.2, 0.18]} castShadow>
            <boxGeometry args={[0.45, 0.5, 0.02]} />
            <meshStandardMaterial color="#1e40af" roughness={0.2} metalness={0.05} />
          </mesh>
          
          {/* Botones */}
          {[-0.1, 0, 0.1].map((y, i) => (
            <mesh key={i} position={[0, y, 0.19]} castShadow>
              <cylinderGeometry args={[0.015, 0.015, 0.01, 8]} />
              <meshStandardMaterial color="#374151" metalness={0.8} roughness={0.2} />
            </mesh>
          ))}
          
          {/* Cuello de la camiseta */}
          <mesh position={[0, 0.42, 0.16]} castShadow>
            <torusGeometry args={[0.12, 0.02, 8, 16]} />
            <meshStandardMaterial color="#1e40af" roughness={0.3} />
          </mesh>
          
          <group ref={neckRef} position={[0, 0.5, 0]}>
            <mesh position={[0, 0.1, 0]} castShadow>
              <cylinderGeometry args={[0.08, 0.1, 0.2, 12]} />
              <meshStandardMaterial color="#deb887" roughness={0.6} />
            </mesh>
            
            <group ref={headRef} position={[0, 0.35, 0]}>
              {/* Cabeza mejorada */}
              <mesh castShadow>
                <sphereGeometry args={[0.28, 32, 32]} />
                <meshStandardMaterial 
                  color="#F5DEB3" 
                  roughness={0.4} 
                  metalness={0.02}
                  normalScale={[0.1, 0.1]}
                />
              </mesh>
              
              {/* Cabello más realista */}
              <mesh position={[0, 0.15, -0.08]} castShadow>
                <sphereGeometry args={[0.3, 24, 16]} />
                <meshStandardMaterial color="#2C1810" roughness={0.9} metalness={0.0} />
              </mesh>
              
              {/* Flequillo */}
              <mesh position={[0, 0.08, 0.25]} castShadow>
                <boxGeometry args={[0.35, 0.1, 0.08]} />
                <meshStandardMaterial color="#2C1810" roughness={0.9} />
              </mesh>
              
              {/* Ojos mejorados */}
              <mesh position={[-0.1, 0.08, 0.22]}>
                <sphereGeometry args={[0.035, 12, 8]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              <mesh position={[0.1, 0.08, 0.22]}>
                <sphereGeometry args={[0.035, 12, 8]} />
                <meshBasicMaterial color="#FFFFFF" />
              </mesh>
              
              {/* Pupilas */}
              <mesh position={[-0.1, 0.08, 0.24]}>
                <sphereGeometry args={[0.015, 8, 8]} />
                <meshBasicMaterial color="#1a4a7a" />
              </mesh>
              <mesh position={[0.1, 0.08, 0.24]}>
                <sphereGeometry args={[0.015, 8, 8]} />
                <meshBasicMaterial color="#1a4a7a" />
              </mesh>
              
              {/* Cejas */}
              <mesh position={[-0.1, 0.12, 0.21]} rotation={[0, 0, 0.2]}>
                <boxGeometry args={[0.08, 0.02, 0.01]} />
                <meshStandardMaterial color="#2C1810" roughness={0.9} />
              </mesh>
              <mesh position={[0.1, 0.12, 0.21]} rotation={[0, 0, -0.2]}>
                <boxGeometry args={[0.08, 0.02, 0.01]} />
                <meshStandardMaterial color="#2C1810" roughness={0.9} />
              </mesh>
              
              {/* Nariz mejorada */}
              <mesh position={[0, 0.02, 0.26]}>
                <coneGeometry args={[0.025, 0.08, 6]} />
                <meshStandardMaterial color="#F5DEB3" roughness={0.4} />
              </mesh>
              
              {/* Boca */}
              <mesh position={[0, -0.05, 0.25]}>
                <boxGeometry args={[0.06, 0.02, 0.01]} />
                <meshStandardMaterial color="#8B3A3A" roughness={0.3} />
              </mesh>
            </group>
          </group>
          
          <group ref={leftShoulderRef} position={[-0.3, 0.3, 0]}>
            <mesh position={[0, 0, 0]} castShadow>
              <sphereGeometry args={[0.1, 16, 16]} />
              <meshStandardMaterial color="#2c3e50" roughness={0.4} />
            </mesh>
            
            <group ref={leftArmRef} position={[0, -0.2, 0]}>
              <mesh position={[0, 0, 0]} castShadow>
                <capsuleGeometry args={[0.08, 0.3, 4, 8]} />
                <meshStandardMaterial color="#34495e" roughness={0.3} />
              </mesh>
              
              <mesh position={[0, -0.2, 0]} castShadow>
                <sphereGeometry args={[0.06, 12, 12]} />
                <meshStandardMaterial color="#2c3e50" roughness={0.4} />
              </mesh>
              
              <group ref={leftForearmRef} position={[0, -0.35, 0]}>
                <mesh position={[0, 0, 0]} castShadow>
                  <capsuleGeometry args={[0.065, 0.28, 4, 8]} />
                  <meshStandardMaterial color="#F5DEB3" roughness={0.4} metalness={0.02} />
                </mesh>
                
                <group ref={leftHandRef} position={[0, -0.22, 0]}>
                  {/* Palma mejorada */}
                  <mesh castShadow>
                    <boxGeometry args={[0.09, 0.16, 0.06]} />
                    <meshStandardMaterial color="#F5DEB3" roughness={0.4} metalness={0.02} />
                  </mesh>
                  
                  {/* Dedos mejorados */}
                  {[
                    { x: -0.03, name: 'indice' },
                    { x: -0.01, name: 'medio' },
                    { x: 0.01, name: 'anular' },
                    { x: 0.03, name: 'menique' }
                  ].map((finger, i) => (
                    <group key={i} position={[finger.x, -0.12, 0]}>
                      {/* Falange 1 */}
                      <mesh position={[0, -0.02, 0]} castShadow>
                        <cylinderGeometry args={[0.01, 0.01, 0.04, 8]} />
                        <meshStandardMaterial color="#F5DEB3" roughness={0.4} />
                      </mesh>
                      {/* Falange 2 */}
                      <mesh position={[0, -0.05, 0]} castShadow>
                        <cylinderGeometry args={[0.009, 0.009, 0.03, 8]} />
                        <meshStandardMaterial color="#F5DEB3" roughness={0.4} />
                      </mesh>
                    </group>
                  ))}
                  
                  {/* Pulgar */}
                  <group position={[0.05, -0.05, 0.02]} rotation={[0, 0, 0.5]}>
                    <mesh position={[0, -0.02, 0]} castShadow>
                      <cylinderGeometry args={[0.012, 0.012, 0.035, 8]} />
                      <meshStandardMaterial color="#F5DEB3" roughness={0.4} />
                    </mesh>
                  </group>
                </group>
              </group>
            </group>
          </group>
          
          <group ref={rightShoulderRef} position={[0.3, 0.3, 0]}>
            <mesh position={[0, 0, 0]} castShadow>
              <sphereGeometry args={[0.1, 16, 16]} />
              <meshStandardMaterial color="#2c3e50" roughness={0.4} />
            </mesh>
            
            <group ref={rightArmRef} position={[0, -0.2, 0]}>
              <mesh position={[0, 0, 0]} castShadow>
                <capsuleGeometry args={[0.08, 0.3, 4, 8]} />
                <meshStandardMaterial color="#34495e" roughness={0.3} />
              </mesh>
              
              <mesh position={[0, -0.2, 0]} castShadow>
                <sphereGeometry args={[0.06, 12, 12]} />
                <meshStandardMaterial color="#2c3e50" roughness={0.4} />
              </mesh>
              
              <group ref={rightForearmRef} position={[0, -0.35, 0]}>
                <mesh position={[0, 0, 0]} castShadow>
                  <capsuleGeometry args={[0.065, 0.28, 4, 8]} />
                  <meshStandardMaterial color="#F5DEB3" roughness={0.4} metalness={0.02} />
                </mesh>
                
                <group ref={rightHandRef} position={[0, -0.22, 0]}>
                  {/* Palma mejorada */}
                  <mesh castShadow>
                    <boxGeometry args={[0.09, 0.16, 0.06]} />
                    <meshStandardMaterial color="#F5DEB3" roughness={0.4} metalness={0.02} />
                  </mesh>
                  
                  {/* Dedos mejorados */}
                  {[
                    { x: -0.03, name: 'indice' },
                    { x: -0.01, name: 'medio' },
                    { x: 0.01, name: 'anular' },
                    { x: 0.03, name: 'menique' }
                  ].map((finger, i) => (
                    <group key={i} position={[finger.x, -0.12, 0]}>
                      {/* Falange 1 */}
                      <mesh position={[0, -0.02, 0]} castShadow>
                        <cylinderGeometry args={[0.01, 0.01, 0.04, 8]} />
                        <meshStandardMaterial color="#F5DEB3" roughness={0.4} />
                      </mesh>
                      {/* Falange 2 */}
                      <mesh position={[0, -0.05, 0]} castShadow>
                        <cylinderGeometry args={[0.009, 0.009, 0.03, 8]} />
                        <meshStandardMaterial color="#F5DEB3" roughness={0.4} />
                      </mesh>
                    </group>
                  ))}
                  
                  {/* Pulgar */}
                  <group position={[-0.05, -0.05, 0.02]} rotation={[0, 0, -0.5]}>
                    <mesh position={[0, -0.02, 0]} castShadow>
                      <cylinderGeometry args={[0.012, 0.012, 0.035, 8]} />
                      <meshStandardMaterial color="#F5DEB3" roughness={0.4} />
                    </mesh>
                  </group>
                </group>
              </group>
            </group>
          </group>
        </group>
        
        {/* Pantalón mejorado */}
        <mesh position={[0, 0, 0]} castShadow>
          <boxGeometry args={[0.45, 0.25, 0.28]} />
          <meshStandardMaterial color="#1a365d" roughness={0.7} metalness={0.0} />
        </mesh>
        
        {/* Cinturón */}
        <mesh position={[0, 0.1, 0]} castShadow>
          <torusGeometry args={[0.225, 0.02, 8, 16]} />
          <meshStandardMaterial color="#451a03" roughness={0.6} metalness={0.3} />
        </mesh>
        
        {/* Hebilla del cinturón */}
        <mesh position={[0, 0.1, 0.14]} castShadow>
          <boxGeometry args={[0.06, 0.04, 0.01]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.1} />
        </mesh>
        
        <group ref={leftThighRef} position={[-0.15, -0.2, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <capsuleGeometry args={[0.11, 0.45, 4, 8]} />
            <meshStandardMaterial color="#1a365d" roughness={0.7} metalness={0.0} />
          </mesh>
          
          <mesh position={[0, -0.4, 0]} castShadow>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color="#F5DEB3" roughness={0.4} metalness={0.02} />
          </mesh>
          
          <group ref={leftCalfRef} position={[0, -0.55, 0]}>
            <mesh position={[0, -0.1, 0]} castShadow>
              <capsuleGeometry args={[0.085, 0.32, 4, 8]} />
              <meshStandardMaterial color="#1a365d" roughness={0.7} />
            </mesh>
            
            <group ref={leftFootRef} position={[0, -0.3, 0]}>
              {/* Zapato mejorado */}
              <mesh position={[0, -0.05, 0.12]} castShadow>
                <boxGeometry args={[0.16, 0.1, 0.35]} />
                <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.4} />
              </mesh>
              
              {/* Suela */}
              <mesh position={[0, -0.1, 0.12]} castShadow>
                <boxGeometry args={[0.18, 0.03, 0.37]} />
                <meshStandardMaterial color="#030712" roughness={0.9} />
              </mesh>
              
              {/* Cordones */}
              <mesh position={[0, -0.02, 0.2]} castShadow>
                <boxGeometry args={[0.02, 0.04, 0.15]} />
                <meshStandardMaterial color="#374151" roughness={0.8} />
              </mesh>
            </group>
          </group>
        </group>
        
        <group ref={rightThighRef} position={[0.15, -0.2, 0]}>
          <mesh position={[0, -0.15, 0]} castShadow>
            <capsuleGeometry args={[0.11, 0.45, 4, 8]} />
            <meshStandardMaterial color="#1a365d" roughness={0.7} metalness={0.0} />
          </mesh>
          
          <mesh position={[0, -0.4, 0]} castShadow>
            <sphereGeometry args={[0.09, 12, 12]} />
            <meshStandardMaterial color="#F5DEB3" roughness={0.4} metalness={0.02} />
          </mesh>
          
          <group ref={rightCalfRef} position={[0, -0.55, 0]}>
            <mesh position={[0, -0.1, 0]} castShadow>
              <capsuleGeometry args={[0.085, 0.32, 4, 8]} />
              <meshStandardMaterial color="#1a365d" roughness={0.7} />
            </mesh>
            
            <group ref={rightFootRef} position={[0, -0.3, 0]}>
              {/* Zapato mejorado */}
              <mesh position={[0, -0.05, 0.12]} castShadow>
                <boxGeometry args={[0.16, 0.1, 0.35]} />
                <meshStandardMaterial color="#0f172a" roughness={0.3} metalness={0.4} />
              </mesh>
              
              {/* Suela */}
              <mesh position={[0, -0.1, 0.12]} castShadow>
                <boxGeometry args={[0.18, 0.03, 0.37]} />
                <meshStandardMaterial color="#030712" roughness={0.9} />
              </mesh>
              
              {/* Cordones */}
              <mesh position={[0, -0.02, 0.2]} castShadow>
                <boxGeometry args={[0.02, 0.04, 0.15]} />
                <meshStandardMaterial color="#374151" roughness={0.8} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
      
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <circleGeometry args={[0.4, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

function NeonSign({ position = [4, 3.5, 0] }) {
  const textRef = useRef();
  const text2Ref = useRef();
  const glowRef = useRef();
  const backRef = useRef();
  
  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const intensity = 0.8 + Math.sin(time * 3) * 0.2;
    
    if (textRef.current) {
      textRef.current.material.emissiveIntensity = intensity;
    }
    if (text2Ref.current) {
      text2Ref.current.material.emissiveIntensity = intensity;
    }
    if (glowRef.current) {
      glowRef.current.material.opacity = 0.3 + Math.sin(time * 2) * 0.1;
    }
    if (backRef.current) {
      backRef.current.material.emissiveIntensity = intensity * 0.3;
    }
  });

  // posición base y offsets
  const [barOffset] = [0.9];
  const signGroup = useRef();

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const sway = Math.sin(t * 1.8) * 0.02;
    if (signGroup.current) {
      signGroup.current.rotation.z = sway;
    }
  });

  return (
    <group position={position}>
      {/* Barra horizontal de la que cuelga el cartel */}
      <mesh position={[0, barOffset + 0.15, 0]} castShadow>
        <cylinderGeometry args={[0.03, 0.03, 3.2, 12]} />
        <meshStandardMaterial color="#222" metalness={0.8} roughness={0.25} />
      </mesh>

      {/* Cadenas - simplemente barras finas para el efecto */}
      <mesh position={[-1.0, barOffset - 0.15, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.6, 8]} />
        <meshStandardMaterial color="#4b4b4b" metalness={0.9} roughness={0.3} />
      </mesh>
      <mesh position={[1.0, barOffset - 0.15, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.6, 8]} />
        <meshStandardMaterial color="#4b4b4b" metalness={0.9} roughness={0.3} />
      </mesh>

      {/* Grupo del cartel que cuelga (sway animado) */}
      <group ref={signGroup} position={[0, barOffset - 0.45, 0]}>
        {/* Marco del cartel más grande */}
        <mesh position={[0, 0, -0.1]} castShadow>
          <boxGeometry args={[5.5, 1.2, 0.18]} />
          <meshStandardMaterial color="#111" roughness={0.25} metalness={0.6} />
        </mesh>

        {/* Fondo negro */}
        <mesh ref={backRef} position={[0, 0, -0.05]}>
          <boxGeometry args={[5.3, 1.0, 0.02]} />
          <meshStandardMaterial 
            color="#000000" 
            emissive="#002200"
            emissiveIntensity={0.12}
            roughness={0.9}
          />
        </mesh>

        {/* Efecto de resplandor */}
        <mesh ref={glowRef} position={[0, 0, 0.02]} scale={1.1}>
          <boxGeometry args={[5.4, 1.1, 0.01]} />
          <meshBasicMaterial 
            color="#00ff88"
            transparent
            opacity={0.28}
          />
        </mesh>

        {/* Texto 3D principal */}
        <Center position={[0, 0.15, 0.05]}>
          <Text3D
            ref={textRef}
            font="/fonts/helvetiker_regular.typeface.json"
            size={0.2}
            height={0.03}
            curveSegments={12}
            bevelEnabled
            bevelThickness={0.005}
            bevelSize={0.005}
            bevelOffset={0}
            bevelSegments={5}
          >
            BIENVENIDOS
            <meshStandardMaterial
              color="#00ff00"
              emissive="#00ff00"
              emissiveIntensity={0.8}
              roughness={0.1}
              metalness={0.1}
            />
          </Text3D>
        </Center>

        {/* Texto 3D secundario */}
        <Center position={[0, -0.2, 0.05]}>
          <Text3D
            ref={text2Ref}
            font="/fonts/helvetiker_regular.typeface.json"
            size={0.15}
            height={0.025}
            curveSegments={12}
            bevelEnabled
            bevelThickness={0.003}
            bevelSize={0.003}
            bevelOffset={0}
            bevelSegments={5}
          >
            A MI PORTFOLIO
            <meshStandardMaterial
              color="#00ff00"
              emissive="#00ff00"
              emissiveIntensity={0.8}
              roughness={0.1}
              metalness={0.1}
            />
          </Text3D>
        </Center>

        {/* Luces laterales */}
        <mesh position={[-2.8, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.0, 8]} />
          <meshStandardMaterial 
            color="#00ff00"
            emissive="#00ff00"
            emissiveIntensity={0.6}
          />
        </mesh>
        <mesh position={[2.8, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.0, 8]} />
          <meshStandardMaterial 
            color="#00ff00"
            emissive="#00ff00"
            emissiveIntensity={0.6}
          />
        </mesh>

        {/* Luz que ilumina hacia abajo */}
        <pointLight
          position={[0, -0.8, 0.5]}
          intensity={1.5}
          color="#00ff00"
          distance={10}
          decay={2}
        />
      </group>
    </group>
  );
}

function Door({ openRef, position = [4, 0, 0], onOpened = () => {} }) {
  const pivot = useRef();
  const doorMesh = useRef();
  const glowRef = useRef();

  // colocar pivot en la posición recibida (las hojas rotarán alrededor de la jamba/bisagra)
  useEffect(() => {
    if (pivot.current) {
      // colocar el pivot en la jamba izquierda: position.x - frameWidth/2 (frameWidth = 1.6)
      pivot.current.position.set(position[0] - 1.6 / 2, position[1], position[2]);
    }
  }, [position]);

  useFrame((state) => {
    if (!pivot.current) return;
    const target = openRef.current ? -Math.PI / 2 : 0;
    pivot.current.rotation.y += (target - pivot.current.rotation.y) * 0.12;

    if (glowRef.current) {
      glowRef.current.material.opacity = 0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }

    if (openRef.current && Math.abs(pivot.current.rotation.y - target) < 0.02) {
      onOpened();
    }
  });

  // dimensiones
  const frameWidth = 1.6;
  const frameHeight = 2.8;
  const leafWidth = 1.4;
  const leafHeight = 2.6;

  return (
    <group>
      {/* Marco estático */}
      <group position={[position[0], position[1], position[2]]}>
        {/* Jambas laterales */}
        <mesh position={[-frameWidth / 2 - 0.03, 1.2, 0]} castShadow>
          <boxGeometry args={[0.06, frameHeight + 0.1, 0.2]} />
          <meshStandardMaterial color="#2f1e14" roughness={0.8} metalness={0.05} />
        </mesh>
        <mesh position={[frameWidth / 2 + 0.03, 1.2, 0]} castShadow>
          <boxGeometry args={[0.06, frameHeight + 0.1, 0.2]} />
          <meshStandardMaterial color="#2f1e14" roughness={0.8} metalness={0.05} />
        </mesh>
        {/* Dintel */}
        <mesh position={[0, frameHeight + 0.02, 0]} castShadow>
          <boxGeometry args={[frameWidth + 0.2, 0.08, 0.2]} />
          <meshStandardMaterial color="#2f1e14" roughness={0.8} metalness={0.05} />
        </mesh>
      </group>

      {/* Hoja de la puerta (rotatoria alrededor de pivot) */}
      <group ref={pivot}>
        <group position={[leafWidth / 2 + 0.03, 0, 0]}>
          <mesh ref={doorMesh} position={[0, 1.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[leafWidth, leafHeight, 0.18]} />
            <meshStandardMaterial color="#5b3d22" roughness={0.6} metalness={0.1} />
          </mesh>

          {/* Paneles decorativos en la hoja */}
          <mesh position={[0, 1.6, 0.095] }>
            <boxGeometry args={[leafWidth - 0.15, 0.6, 0.02]} />
            <meshStandardMaterial color="#4a2f1b" roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.8, 0.095] }>
            <boxGeometry args={[leafWidth - 0.25, 0.6, 0.02]} />
            <meshStandardMaterial color="#4a2f1b" roughness={0.7} />
          </mesh>

          {/* Pomo */}
          <mesh position={[0.5, 1.2, 0.09]} castShadow>
            <cylinderGeometry args={[0.06, 0.06, 0.06, 16]} />
            <meshStandardMaterial color="#d4af37" metalness={0.95} roughness={0.1} />
          </mesh>

          {/* Pequeños pasadores / bisagras visibles */}
          <mesh position={[-0.68, 0.9, 0.09]}>
            <cylinderGeometry args={[0.02, 0.02, 0.08, 8]} />
            <meshStandardMaterial color="#222" metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh position={[-0.68, 1.5, 0.09]}>
            <cylinderGeometry args={[0.02, 0.02, 0.08, 8]} />
            <meshStandardMaterial color="#222" metalness={0.8} roughness={0.3} />
          </mesh>

          <mesh ref={glowRef} position={[0, 1.2, 0]} scale={1.1}>
            <boxGeometry args={[leafWidth + 0.05, leafHeight + 0.05, 0.2]} />
            <meshBasicMaterial color="#ffdd44" transparent opacity={0.12} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function CameraRig({ targetRef }) {
  const { camera } = useThree();
  useFrame(() => {
    if (!targetRef.current) return;
    const target = new THREE.Vector3(...targetRef.current);
    target.y += 1.2; // Apuntar al centro del personaje
    const desired = target.clone().add(new THREE.Vector3(0, 1.0, 4.5)); // Posición más equilibrada
    camera.position.lerp(desired, 0.08);
    camera.lookAt(target);
  });
  return null;
}

export default function IntroScene3D({ onEnter = () => {} }) {
  const posRef = useRef([0, 0, 0]);
  const rotRef = useRef([0, 0, 0]);
  const keys = useKeyboard();
  const doorOpen = useRef(false);
  const [isNearDoor, setIsNearDoor] = useState(false);
  const [entered, setEntered] = useState(false);
  const [dustParticles, setDustParticles] = useState([]);
  const [playerSpeed, setPlayerSpeed] = useState(0);

  const speed = 0.04;
  const turnSpeed = 0.03;

  // Helper: generar textura de graffiti procedimental en un canvas
  function createGraffitiTexture(w = 2048, h = 1024, seed = 0) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");

    // fondo oscuro
    ctx.fillStyle = "#121217";
    ctx.fillRect(0, 0, w, h);

    // paleta vibrante
    const palette = ["#ff3d81", "#ffd54f", "#00e676", "#18ffff", "#ff6d00", "#7c4dff"];

    // manchas y brochazos
    for (let i = 0; i < 80; i++) {
      const col = palette[Math.floor(Math.abs(Math.sin(seed + i)) * palette.length) % palette.length];
      ctx.fillStyle = col;
      ctx.globalAlpha = 0.12 + Math.random() * 0.35;
      const rw = (Math.random() * 0.4 + 0.05) * w;
      const rh = (Math.random() * 0.25 + 0.03) * h;
      const x = Math.random() * (w - rw);
      const y = Math.random() * (h - rh);
      ctx.beginPath();
      ctx.ellipse(x + rw / 2, y + rh / 2, rw / 2, rh / 2, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }

    // tags y strokes
    for (let i = 0; i < 40; i++) {
      ctx.globalAlpha = 0.6 + Math.random() * 0.4;
      ctx.strokeStyle = palette[Math.floor(Math.random() * palette.length)];
      ctx.lineWidth = 6 + Math.random() * 30;
      ctx.beginPath();
      const sx = Math.random() * w;
      const sy = Math.random() * h;
      const ex = sx + (Math.random() - 0.5) * w * 0.5;
      const ey = sy + (Math.random() - 0.5) * h * 0.5;
      ctx.moveTo(sx, sy);
      ctx.quadraticCurveTo((sx + ex) / 2 + (Math.random() - 0.5) * 200, (sy + ey) / 2 + (Math.random() - 0.5) * 80, ex, ey);
      ctx.stroke();
    }

    // Un gran tag central
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = "#ffffff";
    const fontSize = Math.floor(h * 0.16);
    ctx.font = `700 ${fontSize}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.save();
    ctx.translate(w / 2 + (Math.random() - 0.5) * 80, h / 2 + (Math.random() - 0.5) * 30);
    ctx.rotate((Math.random() - 0.5) * 0.25);
    ctx.fillText("ART / PORTFOLIO", w / 2 - w / 2, h / 2 - h / 2);
    ctx.restore();

    // detalles finales (splatter)
    for (let i = 0; i < 300; i++) {
      ctx.globalAlpha = 0.06 + Math.random() * 0.25;
      ctx.fillStyle = palette[Math.floor(Math.random() * palette.length)];
      const x = Math.random() * w;
      const y = Math.random() * h;
      const r = Math.random() * 10;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.encoding = THREE.sRGBEncoding;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 1);
    tex.needsUpdate = true;
    return tex;
  }

  // Crear cuatro texturas (una por pared) con pequeñas variaciones
  const graffitiBack = useMemo(() => createGraffitiTexture(2048, 1024, 1), []);
  const graffitiLeft = useMemo(() => createGraffitiTexture(2048, 1024, 2), []);
  const graffitiRight = useMemo(() => createGraffitiTexture(2048, 1024, 3), []);
  const graffitiFront = useMemo(() => createGraffitiTexture(2048, 1024, 4), []);

  useEffect(() => {
    const checkOpen = (e) => {
      if (e.key.toLowerCase() === "e") {
        if (isNearDoor) {
          doorOpen.current = true;
        }
      }
    };
    window.addEventListener("keydown", checkOpen);
    return () => window.removeEventListener("keydown", checkOpen);
  }, [isNearDoor]);

  const handleDoorOpened = useCallback(() => {
    if (!entered) {
      setEntered(true);
      setTimeout(() => onEnter(), 700);
    }
  }, [onEnter, entered]);

  function PlayerController() {
    const stepTimer = useRef(0);
    
    useFrame(() => {
      const k = keys.current;
      let rotY = rotRef.current[1];
      
      if (k["arrowleft"] || k["a"]) {
        rotY += turnSpeed;
      }
      if (k["arrowright"] || k["d"]) {
        rotY -= turnSpeed;
      }
      
      rotRef.current[1] = rotY;

      let moveX = 0;
      let moveZ = 0;
      let isMoving = false;
      
      if (k["arrowup"] || k["w"]) {
        moveX = -Math.sin(rotY) * speed;
        moveZ = -Math.cos(rotY) * speed;
        isMoving = true;
      }
      if (k["arrowdown"] || k["s"]) {
        moveX = Math.sin(rotY) * speed * 0.5;
        moveZ = Math.cos(rotY) * speed * 0.5;
        isMoving = true;
      }
      
  posRef.current[0] += moveX;
  posRef.current[2] += moveZ;
      
      setPlayerSpeed(Math.sqrt(moveX * moveX + moveZ * moveZ) * 100);

      if (isMoving) {
        stepTimer.current += 1;
        if (stepTimer.current % 15 === 0) {
          const newParticle = {
            id: Date.now() + Math.random(),
            x: posRef.current[0] + (Math.random() - 0.5) * 0.5,
            y: 0.1,
            z: posRef.current[2] + (Math.random() - 0.5) * 0.5,
            life: 30,
            opacity: 0.4
          };
          setDustParticles(prev => [...prev.slice(-8), newParticle]);
        }
      }

      posRef.current[1] = 0;

      const dx = posRef.current[0] - 4;
      const dz = posRef.current[2] - 0;
      const dist = Math.sqrt(dx * dx + dz * dz);
      setIsNearDoor(dist < 1.5);
      // Evitar atravesar las paredes laterales: limitar el movimiento dentro de la sala
      // Dimensiones interiores aproximadas (coinciden con los planos de las paredes)
      const BOUNDS = { minX: -24.5, maxX: 24.5, minZ: -24.5, maxZ: 24.5 };
      // Si la puerta está abierta podríamos permitir salir por su zona, pero por ahora
      // mantenemos al jugador dentro de los muros (puedes pedir abrir paso si quieres)
      posRef.current[0] = Math.max(BOUNDS.minX, Math.min(BOUNDS.maxX, posRef.current[0]));
      posRef.current[2] = Math.max(BOUNDS.minZ, Math.min(BOUNDS.maxZ, posRef.current[2]));
    });
    return null;
  }

  return (
    <div style={{ width: "100%", height: "100vh", position: "relative" }}>
      <div style={{
        position: "absolute",
        left: 20,
        top: 20,
        zIndex: 5,
        background: "linear-gradient(135deg, rgba(15,15,30,0.9), rgba(25,25,50,0.8))",
        padding: "12px 18px",
        borderRadius: 12,
        color: "#fff",
        fontSize: 14,
        fontFamily: "'Segoe UI', sans-serif",
        border: "1px solid rgba(255,255,255,0.1)",
        backdropFilter: "blur(10px)",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)"
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={{ fontSize: "16px" }}>🎮</span>
          <span>Flechas o WASD: mover • E: abrir puerta</span>
        </div>
        {playerSpeed > 0 && (
          <div style={{ 
            marginTop: "4px", 
            fontSize: "12px",
            color: "#4a9eff",
            opacity: 0.8
          }}>
            🏃 Velocidad: {playerSpeed.toFixed(1)}
          </div>
        )}
        {isNearDoor && (
          <div style={{ 
            marginTop: "8px", 
            color: "#4a9eff",
            fontWeight: "bold",
            animation: "pulse 2s infinite"
          }}>
            ✨ [PRESIONA E PARA ENTRAR]
          </div>
        )}
        <div style={{ 
          marginTop: "4px", 
          fontSize: "12px",
          color: "#ffaa44",
          opacity: 0.8
        }}>
          Pos: X:{posRef.current[0].toFixed(1)} Z:{posRef.current[2].toFixed(1)}
        </div>
      </div>

      <div style={{
        position: "absolute",
        top: "50%",
        left: "50%",
        transform: "translate(-50%, -50%)",
        width: "4px",
        height: "4px",
        backgroundColor: "rgba(255,255,255,0.8)",
        borderRadius: "50%",
        zIndex: 3,
        boxShadow: "0 0 10px rgba(255,255,255,0.5)"
      }} />

      <Canvas shadows camera={{ position: [0, 2.5, 5], fov: 60 }}>
        <ambientLight intensity={0.15} color="#1a1a2e" />
        
        <directionalLight
          castShadow
          position={[8, 15, 8]}
          intensity={1.5}
          color="#ffffff"
          shadow-mapSize-width={4096}
          shadow-mapSize-height={4096}
          shadow-camera-far={50}
          shadow-camera-left={-25}
          shadow-camera-right={25}
          shadow-camera-top={25}
          shadow-camera-bottom={-25}
          shadow-bias={-0.0001}
        />
        
        <pointLight
          position={[-5, 8, 5]}
          intensity={0.8}
          color="#4a9eff"
          decay={2}
          distance={20}
        />
        
        <pointLight
          position={[10, 5, -8]}
          intensity={0.6}
          color="#ff8c42"
          decay={2}
          distance={15}
        />
        
        <spotLight
          position={[4, 10, 3]}
          target-position={[4, 0, 0]}
          angle={0.4}
          penumbra={0.6}
          intensity={1.2}
          color="#ffdd44"
          castShadow
          shadow-mapSize-width={2048}
          shadow-mapSize-height={2048}
        />

        {/* Iluminación adicional para el personaje */}
        <pointLight
          position={[0, 3, 2]}
          intensity={0.6}
          color="#ffffff"
          decay={1}
        />
        
        {/* Luz de relleno para suavizar sombras */}
        <pointLight
          position={[-2, 2, 2]}
          intensity={0.3}
          color="#e6f3ff"
          decay={1}
        />
        
        {/* Luz trasera para rim lighting */}
        <pointLight
          position={[0, 2, -2]}
          intensity={0.4}
          color="#fff2e6"
          decay={1}
        />

        {/* Suelo mejorado con textura */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[50, 50]} />
          <meshStandardMaterial 
            color="#2a2a3e" 
            roughness={0.9} 
            metalness={0.1}
            normalScale={[0.5, 0.5]}
          />
        </mesh>

        {/* Grid mejorado */}
        <gridHelper args={[50, 50, "#3a3a4e", "#2f2f3d"]} position={[0, 0.005, 0]} />

        {/* Paredes con graffiti (4 paredes) */}
        {/* Pared trasera */}
        <mesh position={[0, 4, -25]} receiveShadow>
          <planeGeometry args={[70, 16]} />
          <meshStandardMaterial 
            map={graffitiBack}
            roughness={0.85} 
            metalness={0.05}
          />
        </mesh>

        {/* Pared izquierda */}
        <mesh position={[-25, 4, 0]} rotation={[0, Math.PI/2, 0]} receiveShadow>
          <planeGeometry args={[50, 16]} />
          <meshStandardMaterial 
            map={graffitiLeft}
            roughness={0.85}
            metalness={0.05}
          />
        </mesh>
        
        {/* Pared derecha */}
        <mesh position={[25, 4, 0]} rotation={[0, -Math.PI/2, 0]} receiveShadow>
          <planeGeometry args={[50, 16]} />
          <meshStandardMaterial 
            map={graffitiRight}
            roughness={0.85}
            metalness={0.05}
          />
        </mesh>

        {/* Pared frontal (delante de la cámara) */}
        <mesh position={[0, 4, 25]} rotation={[0, Math.PI, 0]} receiveShadow>
          <planeGeometry args={[70, 16]} />
          <meshStandardMaterial 
            map={graffitiFront}
            roughness={0.85}
            metalness={0.05}
          />
        </mesh>

        {/* Techo */}
        <mesh position={[0, 8, 0]} rotation={[Math.PI/2, 0, 0]} receiveShadow>
          <planeGeometry args={[70, 50]} />
          <meshStandardMaterial 
            color="#0d0d15" 
            roughness={0.9}
            metalness={0.0}
          />
        </mesh>

        <Door openRef={doorOpen} position={[4, 0, 0]} onOpened={handleDoorOpened} />

        <Suspense fallback={null}>
          <NeonSign position={[4, 3.5, 0]} />
        </Suspense>

        <TestModel positionRef={posRef} rotationRef={rotRef} />

        {dustParticles.map(particle => (
          <DustParticle 
            key={particle.id} 
            particle={particle} 
            onRemove={(id) => setDustParticles(prev => prev.filter(p => p.id !== id))}
          />
        ))}

        <CameraRig targetRef={posRef} />

        <fog attach="fog" args={["#0a0a15", 12, 45]} />
        <color attach="background" args={["#0a0a15"]} />

        {/* Partículas ambientales mejoradas */}
        {Array.from({ length: 30 }, (_, i) => (
          <mesh key={i} position={[
            (Math.random() - 0.5) * 40,
            Math.random() * 12 + 2,
            (Math.random() - 0.5) * 40
          ]}>
            <sphereGeometry args={[0.015, 8, 6]} />
            <meshBasicMaterial 
              color={i % 3 === 0 ? "#4a9eff" : i % 3 === 1 ? "#00ff88" : "#ffaa44"} 
              transparent 
              opacity={0.4 + Math.random() * 0.3} 
            />
          </mesh>
        ))}

        {/* Luces adicionales en las esquinas */}
        <pointLight
          position={[-15, 6, -15]}
          intensity={0.3}
          color="#4a9eff"
          distance={20}
          decay={2}
        />
        <pointLight
          position={[15, 6, -15]}
          intensity={0.3}
          color="#ff6b6b"
          distance={20}
          decay={2}
        />
        <pointLight
          position={[-15, 6, 15]}
          intensity={0.3}
          color="#51cf66"
          distance={20}
          decay={2}
        />
        <pointLight
          position={[15, 6, 15]}
          intensity={0.3}
          color="#ffd43b"
          distance={20}
          decay={2}
        />

        <PlayerController />
      </Canvas>

      {doorOpen.current && (
        <div style={{
          position: "absolute",
          right: 20,
          bottom: 20,
          zIndex: 5,
          background: "rgba(255,255,255,0.06)",
          padding: "8px 12px",
          borderRadius: 8,
          color: "#fff",
          fontSize: 13
        }}>
          Puerta abierta...
        </div>
      )}
    </div>
  );
}
