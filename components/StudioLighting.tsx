import React, { useRef, useState, useEffect } from 'react';
import { useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../store';
import { LightData } from '../types';

const LightGizmo: React.FC<{ light: LightData; isSelected: boolean }> = ({ light, isSelected }) => {
  const { selectLight } = useStore();
  const meshRef = useRef<THREE.Mesh>(null!);

  // Calculate position from spherical coordinates
  // Similar logic to CameraRig but for lights
  const position = new THREE.Vector3();
  const theta = THREE.MathUtils.degToRad(light.horizontalAngle);
  const phi = THREE.MathUtils.degToRad(90 - light.verticalAngle);
  
  position.x = light.distance * Math.sin(phi) * Math.sin(theta);
  position.y = light.distance * Math.cos(phi);
  position.z = light.distance * Math.sin(phi) * Math.cos(theta);

  // Update position every render (smooth) or prop change
  useFrame(() => {
    if (meshRef.current) {
      meshRef.current.position.copy(position);
      meshRef.current.lookAt(0, 0, 0);
    }
  });

  return (
    <group>
      {/* The Actual Light Source - Only emit light if enabled */}
      {light.type === 'spot' ? (
        <spotLight
          position={position}
          color={light.color}
          intensity={light.enabled ? light.intensity * 2 : 0} 
          castShadow={light.enabled}
          penumbra={0.5}
          lookAt={(new THREE.Vector3(0,0,0) as any)}
        />
      ) : (
        <directionalLight
          position={position}
          color={light.color}
          intensity={light.enabled ? light.intensity : 0}
          castShadow={light.enabled}
        />
      )}

      {/* Visual Gizmo (Clickable) */}
      <mesh
        ref={meshRef}
        onClick={(e) => {
          e.stopPropagation();
          selectLight(light.id);
        }}
        onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
        onPointerOut={() => { document.body.style.cursor = 'auto'; }}
      >
        {/* Light Bulb Representation */}
        <sphereGeometry args={[0.3, 16, 16]} />
        <meshStandardMaterial
          color={light.enabled ? light.color : "#4b5563"} // Color or Gray if disabled
          emissive={light.enabled ? (isSelected ? "#ffff00" : light.color) : "#000000"}
          emissiveIntensity={light.enabled ? (isSelected ? 1.0 : 0.5) : 0}
          toneMapped={false}
        />
        
        {/* Selection Halo */}
        {isSelected && (
          <mesh>
             <sphereGeometry args={[0.35, 16, 16]} />
             <meshBasicMaterial color="#fbbf24" wireframe opacity={0.5} transparent />
          </mesh>
        )}

        {/* Label */}
        <Html position={[0, 0.5, 0]} center style={{ pointerEvents: 'none' }}>
           <div className={`text-[10px] px-1 rounded backdrop-blur-sm text-white whitespace-nowrap transition-opacity ${light.enabled ? 'bg-black/50' : 'bg-red-900/50'} ${isSelected ? 'opacity-100' : 'opacity-0 hover:opacity-100'}`}>
             {light.name} {light.enabled ? '' : '(OFF)'}
           </div>
        </Html>
      </mesh>
    </group>
  );
};

const ControlRing: React.FC<{ selectedLightId: string }> = ({ selectedLightId }) => {
  const { lights, updateLight } = useStore();
  const { gl, controls } = useThree();
  const activeLight = lights.find(l => l.id === selectedLightId);
  const [hovered, setHovered] = useState(false);

  // Use an orange solid ring for light control
  // Make it slightly larger than the camera ring (which is usually radius ~5)
  // We'll base the ring radius on the light's distance for better visual correlation, 
  // OR keep it fixed at ground level. Let's keep it fixed at ground level but visually distinct.
  const ringRadius = 6.5; 

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!activeLight || !activeLight.enabled) return; // Cannot drag if disabled

    if (controls) (controls as any).enabled = false;
    const el = gl.domElement;
    el.setPointerCapture(e.pointerId);
    
    let prevX = e.clientX;
    const sensitivity = 0.5;

    const onPointerMove = (ev: PointerEvent) => {
      const dx = ev.clientX - prevX;
      prevX = ev.clientX;

      // Update Light Angle
      const currentH = useStore.getState().lights.find(l => l.id === selectedLightId)?.horizontalAngle || 0;
      let newH = currentH + dx * sensitivity;
      
      if (newH > 180) newH -= 360;
      if (newH < -180) newH += 360;

      useStore.getState().updateLight(selectedLightId, { horizontalAngle: newH });
    };

    const onPointerUp = (ev: PointerEvent) => {
      el.releasePointerCapture(ev.pointerId);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      if (controls) (controls as any).enabled = true;
    };

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
  };

  if (!activeLight) return null;

  return (
    <group>
      {/* Interaction Hit Plane (Invisible torus to make grabbing easier) */}
      <mesh 
        rotation={[-Math.PI / 2, 0, 0]} 
        onPointerDown={handlePointerDown}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <ringGeometry args={[ringRadius - 0.5, ringRadius + 0.5, 64]} />
        <meshBasicMaterial visible={false} />
      </mesh>

      {/* Visual Ring - Orange Solid */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[ringRadius - 0.05, ringRadius + 0.05, 128]} />
        <meshBasicMaterial 
          color={activeLight.enabled ? "#f97316" : "#4b5563"} 
          opacity={hovered ? 1 : 0.6} 
          transparent 
          side={THREE.DoubleSide} 
        />
      </mesh>
      
      {/* Decorative Dashes */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
         <ringGeometry args={[ringRadius - 0.02, ringRadius + 0.02, 32, 1, 0, Math.PI * 2]} />
         <meshBasicMaterial color="#fff7ed" opacity={0.3} transparent side={THREE.DoubleSide} />
      </mesh>
      
      {/* Active Light Indicator on the ring */}
      <mesh 
        position={[
            ringRadius * Math.sin(THREE.MathUtils.degToRad(activeLight.horizontalAngle)),
            0,
            ringRadius * Math.cos(THREE.MathUtils.degToRad(activeLight.horizontalAngle))
        ]}
      >
        <sphereGeometry args={[0.2, 16, 16]} />
        <meshBasicMaterial color={activeLight.enabled ? "#f97316" : "#4b5563"} />
      </mesh>
    </group>
  );
};

const StudioLighting: React.FC = () => {
  const { lights, selectedLightId } = useStore();

  return (
    <group>
      {/* Render all lights and their gizmos */}
      {lights.map(light => (
        <LightGizmo 
          key={light.id} 
          light={light} 
          isSelected={light.id === selectedLightId} 
        />
      ))}

      {/* Render control ring if a light is selected */}
      {selectedLightId && (
        <ControlRing selectedLightId={selectedLightId} />
      )}
    </group>
  );
};

export default StudioLighting;