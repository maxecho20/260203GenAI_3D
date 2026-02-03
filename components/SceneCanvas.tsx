import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Html, Text } from '@react-three/drei';
import { useStore } from '../store';
import { ThemeMode } from '../types';
import VirtualCameraRig from './VirtualCameraRig';
import StudioLighting from './StudioLighting';
import * as THREE from 'three';

// Augment JSX.IntrinsicElements to include R3F elements
declare global {
  namespace JSX {
    interface IntrinsicElements {
      ambientLight: any;
      directionalLight: any;
      spotLight: any;
      gridHelper: any;
      mesh: any;
      boxGeometry: any;
      meshStandardMaterial: any;
      ringGeometry: any;
      meshBasicMaterial: any;
      color: any;
      sphereGeometry: any;
      group: any;
    }
  }
}

const DirectionLabel: React.FC<{ 
  text: string; 
  position: [number, number, number]; 
  rotation?: [number, number, number];
  color: string;
}> = ({ text, position, rotation = [-Math.PI / 2, 0, 0], color }) => (
  <Text
    position={position}
    rotation={rotation}
    fontSize={0.6}
    color={color}
    fillOpacity={0.4}
    font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff" // Standard font
    anchorX="center"
    anchorY="middle"
  >
    {text}
  </Text>
);

const SubjectPlaceholder: React.FC<{ theme: ThemeMode }> = ({ theme }) => {
  const isDark = theme === ThemeMode.DARK;
  const bodyColor = isDark ? "#6366f1" : "#818cf8";
  
  return (
    <group position={[0, 0, 0]}>
      {/* Main Head/Body Box */}
      <mesh position={[0, 0, 0]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={bodyColor} roughness={0.3} />
      </mesh>
      
      {/* Label */}
      <Html position={[0, 0.8, 0]} center>
        <div className={`text-xs font-mono px-2 py-1 rounded select-none whitespace-nowrap ${isDark ? 'text-white bg-black/50' : 'text-black bg-white/50'}`}>
          Subject
        </div>
      </Html>
    </group>
  );
};

const SceneContent: React.FC = () => {
  const theme = useStore((state) => state.theme);
  
  // Dynamic colors
  const bgColor = theme === ThemeMode.DARK ? '#1f2937' : '#e5e7eb'; 
  const gridColor = theme === ThemeMode.DARK ? '#374151' : '#d1d5db';
  const axisColor = theme === ThemeMode.DARK ? '#4b5563' : '#9ca3af';
  const labelColor = theme === ThemeMode.DARK ? '#9ca3af' : '#6b7280';

  return (
    <>
      <color attach="background" args={[bgColor]} />
      
      <ambientLight intensity={0.2} /> {/* Lower ambient so studio lights pop */}
      
      {/* Replaced hardcoded Directional Light with StudioLighting System */}
      <StudioLighting />
      
      <OrbitControls 
        makeDefault 
        enablePan={false}
        minDistance={2}
        maxDistance={20}
      />

      {/* Ground Grid & Shadow Catcher */}
      <group position={[0, -0.5, 0]}>
         <gridHelper args={[20, 20, gridColor, axisColor]} />
         {/* Invisible plane to catch shadows on the floor */}
         <mesh rotation={[-Math.PI/2, 0, 0]} receiveShadow>
            <planeGeometry args={[20, 20]} />
            <shadowMaterial opacity={0.3} />
         </mesh>
      </group>

      {/* Direction Labels on Floor */}
      <group position={[0, -0.49, 0]}>
        <DirectionLabel text="FRONT" position={[0, 0, 3.5]} color={labelColor} />
        <DirectionLabel text="BACK" position={[0, 0, -3.5]} rotation={[-Math.PI / 2, 0, Math.PI]} color={labelColor} />
        <DirectionLabel text="RIGHT" position={[3.5, 0, 0]} rotation={[-Math.PI / 2, 0, -Math.PI / 2]} color={labelColor} />
        <DirectionLabel text="LEFT" position={[-3.5, 0, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} color={labelColor} />
      </group>

      {/* The Subject */}
      <SubjectPlaceholder theme={theme} />

      {/* Helper Rings for Camera */}
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[4.95, 5.05, 64]} />
        <meshBasicMaterial color="#06b6d4" side={THREE.DoubleSide} transparent opacity={0.3} />
      </mesh>

      <mesh>
        <ringGeometry args={[4.95, 5.05, 64]} />
        <meshBasicMaterial color="#ec4899" side={THREE.DoubleSide} transparent opacity={0.3} />
      </mesh>

      {/* Camera Rig */}
      <VirtualCameraRig />

      {/* Controls Hint */}
      <Html position={[0, -1, 0]} center zIndexRange={[100, 0]} style={{ pointerEvents: 'none' }}>
        <div className={`text-[10px] font-mono whitespace-nowrap px-3 py-1 rounded-full border opacity-60 flex gap-4 ${theme === ThemeMode.DARK ? 'text-white border-white/20 bg-black/20' : 'text-black border-black/20 bg-white/20'}`}>
          <span>🖱️ Drag Space: Rotate Scene</span>
          <span>🖱️ Drag Camera/Light Ring: Adjust Angle</span>
        </div>
      </Html>
    </>
  );
};

const SceneCanvas: React.FC = () => {
  return (
    <div className="w-full h-full relative cursor-default">
      <Canvas shadows camera={{ position: [8, 8, 8], fov: 60 }}>
        <SceneContent />
      </Canvas>
    </div>
  );
};

export default SceneCanvas;