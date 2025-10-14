import React, { Suspense, useRef, useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";

function Model({ positionRef, rotationRef }) {
  const { scene } = useGLTF("/models/character.glb");
  const groupRef = useRef();
  
  // Referencias para animación
  const prevPosition = useRef([0, 0, 0]);
  const walkTime = useRef(0);
  const isMoving = useRef(false);
  const bones = useRef({});
  
  // Configurar el modelo y encontrar los huesos
  useEffect(() => {
    scene.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
      }
      
      // Buscar huesos para animación
      if (child.isBone || child.type === 'Bone') {
        const name = child.name.toLowerCase();
        
        // Brazos
        if (name.includes('leftarm') || name.includes('left_arm') || name.includes('leftupperarm')) {
          bones.current.leftArm = child;
        }
        if (name.includes('rightarm') || name.includes('right_arm') || name.includes('rightupperarm')) {
          bones.current.rightArm = child;
        }
        
        // Antebrazos
        if (name.includes('leftforearm') || name.includes('left_forearm') || name.includes('leftlowerarm')) {
          bones.current.leftForearm = child;
        }
        if (name.includes('rightforearm') || name.includes('right_forearm') || name.includes('rightlowerarm')) {
          bones.current.rightForearm = child;
        }
        
        // Piernas
        if (name.includes('leftleg') || name.includes('left_leg') || name.includes('leftupperleg') || name.includes('leftthigh')) {
          bones.current.leftLeg = child;
        }
        if (name.includes('rightleg') || name.includes('right_leg') || name.includes('rightupperleg') || name.includes('rightthigh')) {
          bones.current.rightLeg = child;
        }
        
        // Pantorrillas
        if (name.includes('leftlowerleg') || name.includes('left_lowerleg') || name.includes('leftshin') || name.includes('leftcalf')) {
          bones.current.leftCalf = child;
        }
        if (name.includes('rightlowerleg') || name.includes('right_lowerleg') || name.includes('rightshin') || name.includes('rightcalf')) {
          bones.current.rightCalf = child;
        }
        
        // Torso para balanceo
        if (name.includes('spine') || name.includes('chest') || name.includes('torso')) {
          bones.current.spine = child;
        }
      }
    });
    
    console.log("Huesos encontrados:", Object.keys(bones.current));
  }, [scene]);
  
  useFrame((state, delta) => {
    if (groupRef.current && positionRef && rotationRef) {
      groupRef.current.position.set(...positionRef.current);
      groupRef.current.rotation.set(
        rotationRef.current[0], 
        rotationRef.current[1] + Math.PI, 
        rotationRef.current[2]
      );
      
      // Detectar movimiento
      const currentPos = positionRef.current;
      const dx = currentPos[0] - prevPosition.current[0];
      const dz = currentPos[2] - prevPosition.current[2];
      const speed = Math.sqrt(dx * dx + dz * dz);
      
      isMoving.current = speed > 0.001;
      
      if (isMoving.current) {
        walkTime.current += delta * 8; // Velocidad de animación
      } else {
        walkTime.current *= 0.95; // Desaceleración gradual
      }
      
      // MANOS: dejar rotación por defecto del modelo (sin animación procedimental)
      // No cambiamos ninguna rotación de los huesos de brazo/antebrazo aquí.
      // Las piernas y el torso mantienen sus animaciones más abajo.
      
      // ANIMACIONES DE PIERNAS
      const legSwing = Math.sin(walkTime.current) * 0.4;
      
      if (bones.current.leftLeg) {
        bones.current.leftLeg.rotation.x = legSwing;
      }
      
      if (bones.current.rightLeg) {
        bones.current.rightLeg.rotation.x = -legSwing; // Opuesta a la izquierda
      }
      
      // ANIMACIONES DE PANTORRILLAS
      if (bones.current.leftCalf) {
        bones.current.leftCalf.rotation.x = Math.max(0, Math.sin(walkTime.current)) * 0.6;
      }
      
      if (bones.current.rightCalf) {
        bones.current.rightCalf.rotation.x = Math.max(0, -Math.sin(walkTime.current)) * 0.6;
      }
      
      // BALANCEO DEL TORSO
      if (bones.current.spine && isMoving.current) {
        bones.current.spine.rotation.y = Math.sin(walkTime.current * 2) * 0.05;
        bones.current.spine.rotation.z = Math.sin(walkTime.current) * 0.02;
      } else if (bones.current.spine) {
        bones.current.spine.rotation.y = 0;
        bones.current.spine.rotation.z = 0;
      }
      
      prevPosition.current = [...currentPos];
    }
  });
  
  return (
    <group ref={groupRef} scale={1.2} position={[0, -0.5, 0]}>
      <primitive object={scene} />
      
    </group>
  );
}

function Fallback() {
  return (
    <mesh position={[0, 1, 0]}>
      <boxGeometry args={[0.5, 1.5, 0.5]} />
      <meshStandardMaterial color="#4a9eff" />
    </mesh>
  );
}

export default function TestModel({ positionRef, rotationRef }) {
  return (
    <Suspense fallback={<Fallback />}>
      <Model positionRef={positionRef} rotationRef={rotationRef} />
    </Suspense>
  );
}

useGLTF.preload("/models/character.glb");