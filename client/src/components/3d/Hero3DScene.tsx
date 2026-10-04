'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface Hero3DSceneProps {
  className?: string;
}

export default function Hero3DScene({ className = '' }: Hero3DSceneProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check WebGL availability
    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglSupported(false);
        return;
      }
    } catch (e) {
      setWebglSupported(false);
      return;
    }

    let animationFrameId: number;
    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || 650;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 8.5;

    // 2. WebGL Renderer with full transparent alpha
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    // 3. Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const pointLightBlue = new THREE.PointLight(0x38bdf8, 4, 25);
    pointLightBlue.position.set(5, 6, 5);
    scene.add(pointLightBlue);

    const pointLightPurple = new THREE.PointLight(0xa855f7, 4.5, 25);
    pointLightPurple.position.set(-5, -5, 4);
    scene.add(pointLightPurple);

    const pointLightAmber = new THREE.PointLight(0xfbbf24, 3, 15);
    pointLightAmber.position.set(0, 0, 0);
    scene.add(pointLightAmber);

    // Main Interactive 3D Model Group
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // Position mainGroup based on screen width
    const updateGroupPosition = (w: number) => {
      if (w >= 1024) {
        mainGroup.position.x = 2.6;
        mainGroup.position.y = 0.15;
        camera.position.z = 8.2;
      } else if (w >= 768) {
        mainGroup.position.x = 1.6;
        mainGroup.position.y = 0.1;
        camera.position.z = 8.8;
      } else {
        mainGroup.position.x = 0;
        mainGroup.position.y = -0.6;
        camera.position.z = 9.4;
      }
    };
    updateGroupPosition(width);

    // 4. Central Knowledge Core (Glowing Polyhedron)
    const coreGeo = new THREE.IcosahedronGeometry(1.2, 0);
    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x4f46e5,
      emissive: 0x312e81,
      emissiveIntensity: 0.7,
      roughness: 0.15,
      metalness: 0.85,
      clearcoat: 1.0,
      clearcoatRoughness: 0.1
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    mainGroup.add(coreMesh);

    // Wireframe Cage around Core
    const wireGeo = new THREE.IcosahedronGeometry(1.5, 1);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      wireframe: true,
      transparent: true,
      opacity: 0.45
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    mainGroup.add(wireMesh);

    // Pulsing inner diamond
    const diamondGeo = new THREE.OctahedronGeometry(0.7, 0);
    const diamondMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      wireframe: true,
      transparent: true,
      opacity: 0.8
    });
    const diamondMesh = new THREE.Mesh(diamondGeo, diamondMat);
    mainGroup.add(diamondMesh);

    // 5. 3D Orbital Rings
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.55
    });
    const ringGeo1 = new THREE.TorusGeometry(2.1, 0.015, 16, 120);
    const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
    ring1.rotation.x = Math.PI / 3;
    ring1.rotation.y = Math.PI / 6;
    mainGroup.add(ring1);

    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xc084fc,
      transparent: true,
      opacity: 0.55
    });
    const ringGeo2 = new THREE.TorusGeometry(2.6, 0.015, 16, 120);
    const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
    ring2.rotation.x = -Math.PI / 4;
    ring2.rotation.y = Math.PI / 3;
    mainGroup.add(ring2);

    const ringMat3 = new THREE.MeshBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.5
    });
    const ringGeo3 = new THREE.TorusGeometry(3.0, 0.015, 16, 120);
    const ring3 = new THREE.Mesh(ringGeo3, ringMat3);
    ring3.rotation.z = Math.PI / 3;
    ring3.rotation.x = Math.PI / 5;
    mainGroup.add(ring3);

    // 6. Orbiting Satellites (Subject Nodes)
    const subjects = [
      { name: 'Toán Học', color: 0x06b6d4, radius: 2.1, speed: 1.0, size: 0.18, angleOffset: 0 },
      { name: 'Vật Lý', color: 0xf59e0b, radius: 2.6, speed: 0.8, size: 0.19, angleOffset: Math.PI / 2 },
      { name: 'Hóa Học', color: 0x10b981, radius: 2.6, speed: -0.7, size: 0.17, angleOffset: Math.PI },
      { name: 'Tiếng Anh', color: 0xec4899, radius: 3.0, speed: 0.6, size: 0.2, angleOffset: (3 * Math.PI) / 2 }
    ];

    const satelliteMeshes: {
      mesh: THREE.Mesh;
      halo: THREE.Mesh;
      data: typeof subjects[0];
    }[] = [];

    subjects.forEach((sub) => {
      const satGroup = new THREE.Group();
      const satGeo = new THREE.SphereGeometry(sub.size, 24, 24);
      const satMat = new THREE.MeshStandardMaterial({
        color: sub.color,
        emissive: sub.color,
        emissiveIntensity: 0.85,
        roughness: 0.2,
        metalness: 0.8
      });
      const satMesh = new THREE.Mesh(satGeo, satMat);
      satGroup.add(satMesh);

      // Glowing Halo
      const haloGeo = new THREE.SphereGeometry(sub.size * 1.6, 16, 16);
      const haloMat = new THREE.MeshBasicMaterial({
        color: sub.color,
        transparent: true,
        opacity: 0.3,
        wireframe: true
      });
      const haloMesh = new THREE.Mesh(haloGeo, haloMat);
      satGroup.add(haloMesh);

      mainGroup.add(satGroup);
      satelliteMeshes.push({ mesh: satGroup as any, halo: haloMesh, data: sub });
    });

    // 7. Full-Screen Cosmic Particle Galaxy
    const particleCount = 420;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    const particleColors = new Float32Array(particleCount * 3);

    const colorBlue = new THREE.Color(0x38bdf8);
    const colorPurple = new THREE.Color(0xa855f7);
    const colorAmber = new THREE.Color(0xfbbf24);

    for (let i = 0; i < particleCount; i++) {
      particlePositions[i * 3] = (Math.random() - 0.5) * 22;
      particlePositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 10;

      const chosenColor = i % 3 === 0 ? colorBlue : i % 3 === 1 ? colorPurple : colorAmber;
      particleColors[i * 3] = chosenColor.r;
      particleColors[i * 3 + 1] = chosenColor.g;
      particleColors[i * 3 + 2] = chosenColor.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));

    const particleMat = new THREE.PointsMaterial({
      size: 0.048,
      vertexColors: true,
      transparent: true,
      opacity: 0.85
    });

    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 8. Global Mouse Parallax Tracking
    let targetRotationX = 0;
    let targetRotationY = 0;

    const handleWindowMouseMove = (event: MouseEvent) => {
      const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;

      targetRotationY = mouseX * 0.45;
      targetRotationX = -mouseY * 0.45;
    };

    const handleWindowTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 0) {
        const touch = event.touches[0];
        const mouseX = (touch.clientX / window.innerWidth) * 2 - 1;
        const mouseY = -(touch.clientY / window.innerHeight) * 2 + 1;

        targetRotationY = mouseX * 0.45;
        targetRotationX = -mouseY * 0.45;
      }
    };

    window.addEventListener('mousemove', handleWindowMouseMove);
    window.addEventListener('touchmove', handleWindowTouchMove, { passive: true });

    // 9. Resize Handling
    const handleResize = () => {
      if (!container) return;
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || 650;

      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
      updateGroupPosition(width);
    };

    window.addEventListener('resize', handleResize);

    // 10. Smooth 60FPS Animation Loop
    const clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Rotate Knowledge Core
      coreMesh.rotation.y = elapsedTime * 0.35;
      coreMesh.rotation.x = elapsedTime * 0.25;

      wireMesh.rotation.y = -elapsedTime * 0.2;
      wireMesh.rotation.z = elapsedTime * 0.15;

      diamondMesh.rotation.x = elapsedTime * 0.5;
      diamondMesh.rotation.y = elapsedTime * 0.6;

      // Orbiting Rings
      ring1.rotation.z = elapsedTime * 0.2;
      ring2.rotation.z = -elapsedTime * 0.15;
      ring3.rotation.y = elapsedTime * 0.18;

      // Orbiting Satellites
      satelliteMeshes.forEach((item) => {
        const angle = elapsedTime * item.data.speed + item.data.angleOffset;
        const x = Math.cos(angle) * item.data.radius;
        const y = Math.sin(angle) * (item.data.radius * 0.45);
        const z = Math.sin(angle) * (item.data.radius * 0.7);

        item.mesh.position.set(x, y, z);
        item.halo.rotation.x = elapsedTime * 1.5;
        item.halo.rotation.y = elapsedTime * 1.5;
      });

      // Ambient Galaxy Drift
      particles.rotation.y = elapsedTime * 0.03;
      particles.rotation.x = elapsedTime * 0.015;

      // Smooth Mouse Parallax Lerp
      mainGroup.rotation.y += (targetRotationY - mainGroup.rotation.y) * 0.06;
      mainGroup.rotation.x += (targetRotationX - mainGroup.rotation.x) * 0.06;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup on unmount
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleWindowMouseMove);
      window.removeEventListener('touchmove', handleWindowTouchMove);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }

      // Dispose Three.js objects
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      diamondGeo.dispose();
      diamondMat.dispose();
      ringGeo1.dispose();
      ringMat1.dispose();
      ringGeo2.dispose();
      ringMat2.dispose();
      ringGeo3.dispose();
      ringMat3.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className={`absolute inset-0 w-full h-full pointer-events-none overflow-hidden select-none ${className}`}
    >
      {/* Fallback if WebGL is disabled */}
      {!webglSupported && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 bg-slate-950/80">
          <div className="w-24 h-24 rounded-full border-4 border-dashed border-purple-500 animate-spin-3d flex items-center justify-center mb-4">
            <span className="text-4xl">🪐</span>
          </div>
          <p className="text-sm font-bold text-purple-200">Không gian tri thức StudyAI 3D</p>
        </div>
      )}
    </div>
  );
}
