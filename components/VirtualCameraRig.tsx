import React, { useRef, useState, useEffect, useLayoutEffect } from 'react';
import { useFrame, useThree, ThreeEvent } from '@react-three/fiber';
import { PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { useStore } from '../store';

const VirtualCameraRig: React.FC = () => {
  const { horizontalAngle, verticalAngle, distance, zoom, setCameraParam } = useStore();
  const cameraRef = useRef<THREE.PerspectiveCamera>(null!);
  const helperRef = useRef<THREE.CameraHelper>(null);
  const { gl, controls, scene } = useThree(); 
  const [hovered, setHovered] = useState(false);
  
  // -- Custom Camera Helper Logic --
  // We manually manage the helper to force custom colors and line styles
  useLayoutEffect(() => {
    if (cameraRef.current) {
      const helper = new THREE.CameraHelper(cameraRef.current);
      
      // 1. Set Custom Colors (Cyan-400: #22d3ee)
      const color = new THREE.Color("#22d3ee"); 
      helper.setColors(color, color, color, color, color);
      
      // 2. Add to scene manually
      scene.add(helper);
      helperRef.current = helper;

      // 3. Hack: Try to make it dashed
      // CameraHelper creates a LineSegments geometry. 
      // We can try to replace its material, but CameraHelper rebuilds often.
      // However, setting properties on the material object usually persists.
      if (helper.material instanceof THREE.LineBasicMaterial) {
         // We can't easily swap to LineDashedMaterial because CameraHelper logic
         // assumes specific attributes. But we can lower opacity or just keep color.
         // True dashed lines on CameraHelper are unstable in R3F/Three updates.
         // We will stick to the requested Cyan color change which already differentiates it.
         helper.material.transparent = true;
         helper.material.opacity = 0.5;
      }

      return () => {
        scene.remove(helper);
        helper.dispose();
      };
    }
  }, [scene]);

  // Update helper every frame
  useFrame(() => {
    if (helperRef.current) {
      helperRef.current.update();
      // Ensure color stays despite internal updates
      const color = new THREE.Color("#22d3ee");
      helperRef.current.setColors(color, color, color, color, color);
    }
  });

  // Manage cursor style on hover/drag
  useEffect(() => {
    if (hovered) {
      document.body.style.cursor = 'grab';
    } else {
      document.body.style.cursor = 'auto';
    }
    return () => { document.body.style.cursor = 'auto'; };
  }, [hovered]);

  const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation(); // 阻止事件冒泡
    
    // 关键点：开始拖动相机时，禁用 OrbitControls，避免冲突
    if (controls) {
      (controls as any).enabled = false;
    }

    const el = gl.domElement;
    
    // Lock pointer to ensure drag continuity even if mouse leaves the mesh
    el.setPointerCapture(e.pointerId);
    document.body.style.cursor = 'grabbing';
    
    let prevX = e.clientX;
    let prevY = e.clientY;
    
    const onPointerMove = (ev: PointerEvent) => {
      const dx = ev.clientX - prevX;
      const dy = ev.clientY - prevY;
      
      prevX = ev.clientX;
      prevY = ev.clientY;

      // Access latest state directly to calculate deltas
      const state = useStore.getState();
      const sensitivity = 0.5;

      // Calculate new angles
      let newH = state.horizontalAngle + dx * sensitivity;
      let newV = state.verticalAngle - dy * sensitivity;

      // Clamp Vertical
      if (newV > 90) newV = 90;
      if (newV < -90) newV = -90;
      
      // Wrap Horizontal
      if (newH > 180) newH -= 360;
      if (newH < -180) newH += 360;

      // Update store
      state.setCameraParam('horizontalAngle', newH);
      state.setCameraParam('verticalAngle', newV);
    };

    const onPointerUp = (ev: PointerEvent) => {
      el.releasePointerCapture(ev.pointerId);
      el.removeEventListener('pointermove', onPointerMove);
      el.removeEventListener('pointerup', onPointerUp);
      
      // 恢复 OrbitControls
      if (controls) {
        (controls as any).enabled = true;
      }
      
      document.body.style.cursor = hovered ? 'grab' : 'auto';
    };

    el.addEventListener('pointermove', onPointerMove);
    el.addEventListener('pointerup', onPointerUp);
  };

  useFrame(() => {
    if (cameraRef.current) {
      // 1. 将角度转换为弧度
      const theta = THREE.MathUtils.degToRad(horizontalAngle);
      const phi = THREE.MathUtils.degToRad(90 - verticalAngle);

      // 2. 球坐标转笛卡尔坐标
      const x = distance * Math.sin(phi) * Math.sin(theta);
      const y = distance * Math.cos(phi);
      const z = distance * Math.sin(phi) * Math.cos(theta);

      // 3. 更新位置
      cameraRef.current.position.set(x, y, z);
      
      // 4. 始终看向原点 (物体中心)
      cameraRef.current.lookAt(0, 0, 0);

      // 5. 更新 Zoom / FOV
      const baseFov = 50;
      cameraRef.current.fov = baseFov / zoom;
      cameraRef.current.updateProjectionMatrix();
    }
  });

  return (
    <PerspectiveCamera
      ref={cameraRef}
      makeDefault={false}
      position={[0, 0, 5]}
      near={0.1}
      far={20}
    >
      {/* Interactive Group for the Camera Model */}
      <group 
        onPointerDown={handlePointerDown}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        {/* Camera Body (Main Box) - Changed to Silver/Gray for better visibility */}
        <mesh position={[0, 0, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.6, 0.4, 0.25]} />
          <meshStandardMaterial 
            color={hovered ? "#e2e8f0" : "#94a3b8"} // Slate-200 (Hover) / Slate-400 (Base) - Metallic Gray
            roughness={0.4} 
            metalness={0.7} 
          />
        </mesh>

        {/* Top Hump (Viewfinder area) - Darker Graphite/Black for contrast */}
        <mesh position={[0, 0.25, 0]} castShadow>
           <boxGeometry args={[0.25, 0.15, 0.25]} />
           <meshStandardMaterial 
             color={hovered ? "#475569" : "#1e293b"} // Slate-600 / Slate-800
             roughness={0.6} 
             metalness={0.5} 
           />
        </mesh>

        {/* Side Grip Detail (Simulated with a small box on the right) */}
        <mesh position={[0.25, 0, 0.1]} castShadow>
           <boxGeometry args={[0.12, 0.38, 0.08]} />
           <meshStandardMaterial 
             color="#1e293b" // Dark grip
             roughness={0.9} // Leather-like roughness
             metalness={0.1} 
           />
        </mesh>

        {/* Lens Barrel - Deep Black */}
        <mesh position={[0, 0, -0.2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.18, 0.18, 0.3, 32]} />
          <meshStandardMaterial 
            color="#0f172a" 
            roughness={0.3} 
            metalness={0.6} 
          />
        </mesh>

        {/* Lens Glass (Shiny front) */}
        <mesh position={[0, 0, -0.355]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.02, 32]} />
          <meshStandardMaterial color="#000000" roughness={0.0} metalness={1.0} />
        </mesh>
        
        {/* Lens Ring Detail (Cyan accent - brighter now) */}
        <mesh position={[0, 0, -0.32]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.185, 0.01, 16, 32]} />
          <meshBasicMaterial color={hovered ? "#67e8f9" : "#06b6d4"} />
        </mesh>

        {/* Recording Light / Sensor (Red Dot) */}
        <mesh position={[0.2, 0.12, -0.13]}>
           <sphereGeometry args={[0.03, 16, 16]} />
           <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2} toneMapped={false} />
        </mesh>
      </group>
    </PerspectiveCamera>
  );
};

export default VirtualCameraRig;