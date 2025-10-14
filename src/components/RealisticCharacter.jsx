import React, { useRef, useEffect, Suspense } from "react";
import { useGLTF, useAnimations } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";

function CharacterModel({ positionRef, rotationRef, ...props }) {
  const group = useRef();
  const { scene, animations } = useGLTF("/models/character.glb");
  const { actions } = useAnimations(animations, group);

  useFrame(() => {
    if (group.current && positionRef && rotationRef) {
      group.current.position.set(...positionRef.current);
      group.current.rotation.set(...rotationRef.current);
    }
  });

  useEffect(() => {
    // Configurar materiales para mejor calidad
    if (scene) {
      scene.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
          
          // Mejorar materiales si existen
          if (child.material) {
            child.material.envMapIntensity = 0.5;
            child.material.roughness = 0.4;
            child.material.metalness = 0.1;
          }
        }
      });
    }
    
    // Activar animación idle si existe
    if (actions && actions.idle) {
      actions.idle.play();
    } else if (actions && Object.keys(actions).length > 0) {
      // Reproducir la primera animación disponible
      const firstAction = Object.keys(actions)[0];
      actions[firstAction].play();
    }
  }, [actions, scene]);

  return (
    <group ref={group} {...props} scale={1.5} position={[0, -0.9, 0]}>
      <primitive object={scene} />
      
      {/* Sombra circular mejorada */}
      <mesh position={[0, 0.01, 0]} rotation={[-Math.PI/2, 0, 0]}>
        <circleGeometry args={[0.8, 32]} />
        <meshBasicMaterial color="#000000" transparent opacity={0.4} />
      </mesh>
    </group>
  );
}

// Componente de fallback mientras carga
function LoadingFallback() {
  return (
    <group>
      {/* Personaje simple mientras carga */}
      <mesh position={[0, 1, 0]} castShadow>
        <capsuleGeometry args={[0.3, 1.5, 4, 8]} />
        <meshStandardMaterial color="#4a9eff" />
      </mesh>
      
      {/* Cabeza */}
      <mesh position={[0, 1.8, 0]} castShadow>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#F5DEB3" />
      </mesh>
      
      {/* Texto de carga */}
      <mesh position={[0, 2.5, 0]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
    </group>
  );
}

export default function RealisticCharacter({ positionRef, rotationRef, ...props }) {
  return (
    <Suspense fallback={<LoadingFallback />}>
      <CharacterModel positionRef={positionRef} rotationRef={rotationRef} {...props} />
    </Suspense>
  );
}

// Precargar el modelo
useGLTF.preload("/models/character.glb");