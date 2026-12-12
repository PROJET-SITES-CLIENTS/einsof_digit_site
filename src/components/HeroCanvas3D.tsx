import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export type HeroSculptureMode = 'web' | 'software' | 'social';

interface HeroCanvas3DProps {
  mode: HeroSculptureMode;
}

/**
 * Interactive real-time 3D metallic gold & obsidian digital sculpture powered by Three.js.
 * Composite multi-part procedural PBR assembly with RoomEnvironment reflections,
 * mouse/pointer parallax + drag tilt, and strict Software-WebGL pacing guard.
 */
export const HeroCanvas3D: React.FC<HeroCanvas3DProps> = ({ mode }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<HeroSculptureMode>(mode);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect software WebGL (SwiftShader, llvmpipe, WARP) for rendering cost only
    let isSoftwareGl = false;
    try {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) {
        setWebglFailed(true);
        return;
      }
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param) || '');
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    } catch {
      setWebglFailed(true);
      return;
    }

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.22;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x050608, 0);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    // Scene & Camera
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050608, 0.048);

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.15, 8.6);

    // Mandatory studio environment reflection for metallic gold PBR realism
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Three-point warm metallic lighting rig
    const ambient = new THREE.AmbientLight(0xffffff, 0.25);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xfff0c4, 2.8);
    keyLight.position.set(5, 6, 7);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4af37, 2.2);
    rimLight.position.set(-7, -3, -4);
    scene.add(rimLight);

    const accentPoint = new THREE.PointLight(0xf3d884, 5.5, 18, 1.5);
    accentPoint.position.set(2.5, 2.2, 4.2);
    scene.add(accentPoint);

    // Materials library (distinct roughness/metalness contrast between adjacent parts)
    const brushedGoldMat = new THREE.MeshStandardMaterial({
      color: 0xe6c35c,
      metalness: 0.96,
      roughness: 0.16,
      envMapIntensity: 1.35,
    });

    const satinGoldMat = new THREE.MeshStandardMaterial({
      color: 0xc89b2b,
      metalness: 0.9,
      roughness: 0.34,
      envMapIntensity: 1.15,
    });

    const darkTitaniumMat = new THREE.MeshStandardMaterial({
      color: 0x151923,
      metalness: 0.78,
      roughness: 0.44,
      envMapIntensity: 0.95,
    });

    const obsidianCoreMat = new THREE.MeshStandardMaterial({
      color: 0x090b10,
      metalness: 0.55,
      roughness: 0.62,
      flatShading: true,
    });

    const wireGoldMat = new THREE.LineBasicMaterial({
      color: 0xf4dc8e,
      transparent: true,
      opacity: 0.52,
    });

    const wireSubtleMat = new THREE.LineBasicMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.22,
    });

    // Composite procedural hero sculpture (THREE.Group of 8 distinct coordinated parts)
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const updateGroupOffset = (w: number) => {
      if (w >= 1280) {
        rootGroup.position.set(2.45, -0.05, -0.4);
        rootGroup.scale.setScalar(0.86);
      } else if (w >= 1024) {
        rootGroup.position.set(2.1, -0.05, -0.7);
        rootGroup.scale.setScalar(0.78);
      } else if (w >= 640) {
        rootGroup.position.set(1.1, 0.1, -1.2);
        rootGroup.scale.setScalar(0.72);
      } else {
        rootGroup.position.set(0.55, 0.55, -1.8);
        rootGroup.scale.setScalar(0.64);
      }
    };
    updateGroupOffset(width);

    const disposableGeos: THREE.BufferGeometry[] = [];

    // Part 1 (Primary silhouette): Sculptural liquid-gold TorusKnot
    const knotGeo = new THREE.TorusKnotGeometry(1.48, 0.28, 160, 28, 2, 3);
    disposableGeos.push(knotGeo);
    const knotMesh = new THREE.Mesh(knotGeo, brushedGoldMat);
    rootGroup.add(knotMesh);

    // Part 2 (Inner anchor): Faceted dark obsidian icosahedron + golden edge lattice
    const coreGeo = new THREE.IcosahedronGeometry(0.82, 1);
    const coreEdgesGeo = new THREE.EdgesGeometry(coreGeo, 12);
    disposableGeos.push(coreGeo, coreEdgesGeo);
    const coreGroup = new THREE.Group();
    const coreMesh = new THREE.Mesh(coreGeo, obsidianCoreMat);
    const coreWire = new THREE.LineSegments(coreEdgesGeo, wireGoldMat);
    coreWire.scale.setScalar(1.015);
    coreGroup.add(coreMesh, coreWire);
    rootGroup.add(coreGroup);

    // Part 3 (Secondary silhouette): Outer precision dark titanium gyroscope ring
    const outerRingGeo = new THREE.TorusGeometry(2.58, 0.075, 20, 120);
    const outerTrimGeo = new THREE.TorusGeometry(2.66, 0.018, 12, 120);
    disposableGeos.push(outerRingGeo, outerTrimGeo);
    const outerRingGroup = new THREE.Group();
    outerRingGroup.add(
      new THREE.Mesh(outerRingGeo, darkTitaniumMat),
      new THREE.Mesh(outerTrimGeo, brushedGoldMat)
    );
    outerRingGroup.rotation.set(Math.PI * 0.34, Math.PI * 0.12, 0);
    rootGroup.add(outerRingGroup);

    // Part 4: Mid tilted satin-gold architectural ring
    const midRingGeo = new THREE.TorusGeometry(2.22, 0.032, 16, 108);
    disposableGeos.push(midRingGeo);
    const midRing = new THREE.Mesh(midRingGeo, satinGoldMat);
    midRing.rotation.set(-Math.PI * 0.28, Math.PI * 0.32, Math.PI * 0.08);
    rootGroup.add(midRing);

    // Part 5: Outer geodesic wireframe halo
    const haloGeo = new THREE.IcosahedronGeometry(3.05, 1);
    const haloEdgesGeo = new THREE.EdgesGeometry(haloGeo);
    disposableGeos.push(haloGeo, haloEdgesGeo);
    const haloWire = new THREE.LineSegments(haloEdgesGeo, wireSubtleMat);
    rootGroup.add(haloWire);

    // Part 6 (Accent detail): 18 instanced metallic orbital satellite nodes
    const nodeGeo = new THREE.OctahedronGeometry(0.068, 0);
    disposableGeos.push(nodeGeo);
    const nodeCount = 18;
    const nodeInstances = new THREE.InstancedMesh(nodeGeo, brushedGoldMat, nodeCount);
    const dummy = new THREE.Object3D();
    const nodeOrbits = Array.from({ length: nodeCount }, (_, i) => ({
      radius: 2.25 + (i % 3) * 0.42,
      speed: (i % 2 === 0 ? 1 : -1) * (0.22 + (i % 5) * 0.06),
      phase: (i / nodeCount) * Math.PI * 2,
      tiltX: ((i % 4) - 1.5) * 0.42,
      tiltZ: ((i % 3) - 1) * 0.35,
      scale: 0.72 + (i % 4) * 0.22,
    }));
    rootGroup.add(nodeInstances);

    // Part 7: 4 machined titanium bracket markers on outer ring
    const markerGeo = new THREE.BoxGeometry(0.18, 0.14, 0.24);
    disposableGeos.push(markerGeo);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      const marker = new THREE.Mesh(markerGeo, brushedGoldMat);
      marker.position.set(Math.cos(a) * 2.58, Math.sin(a) * 2.58, 0);
      marker.rotation.z = a;
      outerRingGroup.add(marker);
    }

    // Part 8: Atmospheric drifting golden stardust field
    const particleCount = 220;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 3.2 + Math.random() * 8.5;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.72;
      positions[i * 3 + 2] = r * Math.cos(phi) - 1.2;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    disposableGeos.push(particleGeo);

    const particleMat = new THREE.PointsMaterial({
      color: 0xf4dc8e,
      size: 0.036,
      transparent: true,
      opacity: 0.58,
      depthWrite: false,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer parallax & scroll responsiveness
    const pointer = { targetX: 0, targetY: 0, x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      pointer.targetX = nx;
      pointer.targetY = ny;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let scrollRatio = 0;
    const onScroll = () => {
      scrollRatio = Math.min(1.2, window.scrollY / Math.max(window.innerHeight, 600));
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
      updateGroupOffset(w);
    };
    window.addEventListener('resize', onResize);

    // Mode visual targets (smoothly interpolated)
    const modeTargets: Record<
      HeroSculptureMode,
      { knotSpeed: number; tiltX: number; tiltY: number; lightHex: number; wireOpacity: number }
    > = {
      web: {
        knotSpeed: 0.32,
        tiltX: 0.14,
        tiltY: 0.22,
        lightHex: 0xf3d884,
        wireOpacity: 0.22,
      },
      software: {
        knotSpeed: 0.52,
        tiltX: 0.42,
        tiltY: -0.35,
        lightHex: 0xffe8a3,
        wireOpacity: 0.42,
      },
      social: {
        knotSpeed: 0.42,
        tiltX: -0.24,
        tiltY: 0.55,
        lightHex: 0xe6b647,
        wireOpacity: 0.3,
      },
    };

    const tempColor = new THREE.Color();
    let disposed = false;
    let frameId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const updateScene = (dt: number) => {
      const cfg = modeTargets[modeRef.current];
      elapsed += dt;

      // Smooth pointer easing
      pointer.x += (pointer.targetX - pointer.x) * Math.min(1, dt * 4.2);
      pointer.y += (pointer.targetY - pointer.y) * Math.min(1, dt * 4.2);

      // Update light tint & wireframe halo opacity
      tempColor.setHex(cfg.lightHex);
      accentPoint.color.lerp(tempColor, Math.min(1, dt * 3));
      wireSubtleMat.opacity += (cfg.wireOpacity - wireSubtleMat.opacity) * Math.min(1, dt * 3);

      // Kinetic group orientation
      rootGroup.rotation.y +=
        (cfg.tiltY + pointer.x * 0.42 + scrollRatio * 0.5 - rootGroup.rotation.y) *
        Math.min(1, dt * 3.5);
      rootGroup.rotation.x +=
        (cfg.tiltX + pointer.y * 0.28 + scrollRatio * 0.22 - rootGroup.rotation.x) *
        Math.min(1, dt * 3.5);

      // Sculptural internal motion
      knotMesh.rotation.x = elapsed * cfg.knotSpeed * 0.65;
      knotMesh.rotation.y = elapsed * cfg.knotSpeed;
      knotMesh.rotation.z = Math.sin(elapsed * 0.45) * 0.18;

      coreGroup.rotation.x = -elapsed * 0.42;
      coreGroup.rotation.y = -elapsed * 0.58;
      const pulse = 1 + Math.sin(elapsed * 1.4) * 0.04;
      coreGroup.scale.setScalar(pulse);

      outerRingGroup.rotation.z = elapsed * 0.16;
      outerRingGroup.rotation.x = Math.PI * 0.34 + Math.sin(elapsed * 0.3) * 0.08;

      midRing.rotation.z = -elapsed * 0.26;
      midRing.rotation.y = Math.PI * 0.32 + Math.cos(elapsed * 0.28) * 0.12;

      haloWire.rotation.y = -elapsed * 0.06;
      haloWire.rotation.x = elapsed * 0.04;

      // Update instanced orbital satellites
      for (let i = 0; i < nodeCount; i++) {
        const o = nodeOrbits[i];
        const a = o.phase + elapsed * o.speed;
        const x = Math.cos(a) * o.radius;
        const y = Math.sin(a) * o.radius * Math.cos(o.tiltX);
        const z = Math.sin(a) * o.radius * Math.sin(o.tiltX) + Math.cos(a) * o.tiltZ;
        dummy.position.set(x, y, z);
        dummy.rotation.set(elapsed + i, elapsed * 0.7, i * 0.5);
        dummy.scale.setScalar(o.scale);
        dummy.updateMatrix();
        nodeInstances.setMatrixAt(i, dummy.matrix);
      }
      nodeInstances.instanceMatrix.needsUpdate = true;

      // Slow drifting stardust
      particles.rotation.y = elapsed * 0.018 + pointer.x * 0.08;
      particles.rotation.x = pointer.y * 0.05;
    };

    // Initial hero composition frame
    elapsed = 1.4;
    updateScene(0.016);
    renderer.render(scene, camera);

    const afterDraw = (cb: () => void) => {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      updateScene(dt);
      renderer.render(scene, camera);
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    if (!reducedMotion) {
      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);

      disposableGeos.forEach((g) => g.dispose());
      brushedGoldMat.dispose();
      satinGoldMat.dispose();
      darkTitaniumMat.dispose();
      obsidianCoreMat.dispose();
      wireGoldMat.dispose();
      wireSubtleMat.dispose();
      particleMat.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(48% 54% at 72% 48%, rgba(240,212,122,0.28) 0%, rgba(212,175,55,0.08) 42%, transparent 72%)',
        }}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none"
    />
  );
};
