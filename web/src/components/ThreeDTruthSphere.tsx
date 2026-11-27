// src/components/ThreeDTruthSphere.tsx
import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { TRUTH_NODES_3D } from "../mockData";
import { TruthNode3D, FactCheckVerdict } from "../types";
import { ThemeConfig } from "../themes";
import { Sparkles, Play, Pause, RotateCw, Filter, ExternalLink, ShieldCheck, AlertTriangle, XCircle, HelpCircle } from "lucide-react";

interface Props {
  theme: ThemeConfig;
  onSelectNode?: (node: TruthNode3D) => void;
}

export const ThreeDTruthSphere: React.FC<Props> = ({ theme, onSelectNode }) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [selectedNode, setSelectedNode] = useState<TruthNode3D | null>(TRUTH_NODES_3D[0]);
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [filterVerdict, setFilterVerdict] = useState<string>("all");

  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sphereGroupRef = useRef<THREE.Group | null>(null);
  const nodeMeshesRef = useRef<{ mesh: THREE.Mesh; data: TruthNode3D }[]>([]);
  const isDraggingRef = useRef<boolean>(false);
  const previousMousePositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const getVerdictColor = (verdict: FactCheckVerdict): number => {
    switch (verdict) {
      case "Supported":
        return 0x10b981; // Green
      case "False / Contradicted":
        return 0xef4444; // Red
      case "Misleading / Missing Context":
        return 0xf59e0b; // Yellow
      case "Unverified / Insufficient Evidence":
        return 0x38bdf8; // Sky Blue
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.z = 11;

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x00f0ff, 2.5);
    dirLight1.position.set(5, 10, 7);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xff007f, 2.0);
    dirLight2.position.set(-5, -10, -7);
    scene.add(dirLight2);

    // 5. Main Group
    const group = new THREE.Group();
    sphereGroupRef.current = group;
    scene.add(group);

    // 6. Holographic Core Wireframe Sphere
    const innerGeo = new THREE.IcosahedronGeometry(3.6, 2);
    const innerMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(theme.colors.primary),
      wireframe: true,
      transparent: true,
      opacity: 0.18,
    });
    const innerSphere = new THREE.Mesh(innerGeo, innerMat);
    group.add(innerSphere);

    // Lat/Long Rings
    const ringGeo = new THREE.RingGeometry(3.62, 3.65, 64);
    const ringMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(theme.colors.primary),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat);
    ring1.rotation.x = Math.PI / 2;
    group.add(ring1);

    const ring2 = new THREE.Mesh(ringGeo, ringMat);
    ring2.rotation.y = Math.PI / 2;
    group.add(ring2);

    // 7. Background Starfield / Particle Cloud
    const particleGeo = new THREE.BufferGeometry();
    const particleCount = 280;
    const posArray = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 22;
    }
    particleGeo.setAttribute("position", new THREE.BufferAttribute(posArray, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.06,
      color: new THREE.Color(theme.colors.primary),
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // 8. Add Truth Nodes
    nodeMeshesRef.current = [];
    TRUTH_NODES_3D.forEach((node) => {
      const color = getVerdictColor(node.verdict);

      // Node mesh
      const nodeGeo = new THREE.SphereGeometry(node.size, 24, 24);
      const nodeMat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color),
        emissive: new THREE.Color(color),
        emissiveIntensity: 0.6,
        roughness: 0.2,
        metalness: 0.7,
      });
      const nodeMesh = new THREE.Mesh(nodeGeo, nodeMat);
      nodeMesh.position.set(...node.position);

      // Outer Glow Halo
      const haloGeo = new THREE.SphereGeometry(node.size * 1.55, 16, 16);
      const haloMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity: 0.25,
        wireframe: true,
      });
      const halo = new THREE.Mesh(haloGeo, haloMat);
      nodeMesh.add(halo);

      // Connector line to center core
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(...node.position),
      ]);
      const lineMat = new THREE.LineBasicMaterial({
        color: new THREE.Color(color),
        transparent: true,
        opacity: 0.25,
      });
      const line = new THREE.Line(lineGeo, lineMat);
      group.add(line);

      group.add(nodeMesh);
      nodeMeshesRef.current.push({ mesh: nodeMesh, data: node });
    });

    // 9. Raycasting Setup for Hover/Click
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      isDraggingRef.current = true;
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;
      previousMousePositionRef.current = { x: clientX, y: clientY };
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
      const clientY = "touches" in e ? e.touches[0].clientY : e.clientY;

      if (isDraggingRef.current && group) {
        const deltaX = clientX - previousMousePositionRef.current.x;
        const deltaY = clientY - previousMousePositionRef.current.y;
        group.rotation.y += deltaX * 0.006;
        group.rotation.x += deltaY * 0.006;
        previousMousePositionRef.current = { x: clientX, y: clientY };
      }

      // Check raycast hover
      const rect = container.getBoundingClientRect();
      mouse.x = ((clientX - rect.left) / container.clientWidth) * 2 - 1;
      mouse.y = -((clientY - rect.top) / container.clientHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const targets = nodeMeshesRef.current.map((n) => n.mesh);
      const intersects = raycaster.intersectObjects(targets);

      if (intersects.length > 0) {
        const hit = nodeMeshesRef.current.find((n) => n.mesh === intersects[0].object);
        if (hit) {
          container.style.cursor = "pointer";
          setSelectedNode(hit.data);
        }
      } else {
        container.style.cursor = "grab";
      }
    };

    const handlePointerUp = () => {
      isDraggingRef.current = false;
    };

    const handleCanvasClick = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / container.clientWidth) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / container.clientHeight) * 2 + 1;

      raycaster.setFromCamera(mouse, camera);
      const targets = nodeMeshesRef.current.map((n) => n.mesh);
      const intersects = raycaster.intersectObjects(targets);

      if (intersects.length > 0) {
        const hit = nodeMeshesRef.current.find((n) => n.mesh === intersects[0].object);
        if (hit) {
          setSelectedNode(hit.data);
          onSelectNode?.(hit.data);
        }
      }
    };

    container.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("mousemove", handlePointerMove);
    window.addEventListener("mouseup", handlePointerUp);
    container.addEventListener("touchstart", handlePointerDown, { passive: true });
    window.addEventListener("touchmove", handlePointerMove, { passive: true });
    window.addEventListener("touchend", handlePointerUp);
    container.addEventListener("click", handleCanvasClick);

    // 10. Resize Observer
    const handleResize = () => {
      if (!container || !rendererRef.current) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // 11. Animation Loop
    let animId: number;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      if (isRotating && !isDraggingRef.current) {
        group.rotation.y += 0.0035;
      }

      // Gentle wave animation for inner core
      innerSphere.rotation.x = elapsedTime * 0.1;
      innerSphere.rotation.y = elapsedTime * 0.15;

      // Pulse node halos
      nodeMeshesRef.current.forEach(({ mesh }, idx) => {
        const halo = mesh.children[0];
        if (halo) {
          const scale = 1.0 + Math.sin(elapsedTime * 3 + idx) * 0.08;
          halo.scale.set(scale, scale, scale);
        }
      });

      particles.rotation.y = elapsedTime * 0.02;

      renderer.render(scene, camera);
    };
    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", handleResize);
      container.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("mousemove", handlePointerMove);
      window.removeEventListener("mouseup", handlePointerUp);
      container.removeEventListener("touchstart", handlePointerDown);
      window.removeEventListener("touchmove", handlePointerMove);
      window.removeEventListener("touchend", handlePointerUp);
      container.removeEventListener("click", handleCanvasClick);

      if (rendererRef.current && rendererRef.current.domElement) {
        container.removeChild(rendererRef.current.domElement);
        rendererRef.current.dispose();
      }
    };
  }, [theme.id]);

  // Filter effect
  useEffect(() => {
    nodeMeshesRef.current.forEach(({ mesh, data }) => {
      if (filterVerdict === "all") {
        mesh.visible = true;
      } else if (filterVerdict === "supported") {
        mesh.visible = data.verdict === "Supported";
      } else if (filterVerdict === "false") {
        mesh.visible = data.verdict === "False / Contradicted";
      } else if (filterVerdict === "misleading") {
        mesh.visible = data.verdict === "Misleading / Missing Context";
      }
    });
  }, [filterVerdict]);

  const getVerdictBadge = (verdict: FactCheckVerdict) => {
    switch (verdict) {
      case "Supported":
        return {
          icon: <ShieldCheck size={14} className="text-emerald-400" />,
          bg: "bg-emerald-500/15 border-emerald-500/30 text-emerald-400",
        };
      case "False / Contradicted":
        return {
          icon: <XCircle size={14} className="text-red-400" />,
          bg: "bg-red-500/15 border-red-500/30 text-red-400",
        };
      case "Misleading / Missing Context":
        return {
          icon: <AlertTriangle size={14} className="text-amber-400" />,
          bg: "bg-amber-500/15 border-amber-500/30 text-amber-400",
        };
      case "Unverified / Insufficient Evidence":
        return {
          icon: <HelpCircle size={14} className="text-sky-400" />,
          bg: "bg-sky-500/15 border-sky-500/30 text-sky-400",
        };
    }
  };

  return (
    <div className="relative w-full h-[520px] md:h-[620px] rounded-2xl overflow-hidden border backdrop-blur-md flex flex-col transition-all duration-300"
      style={{
        backgroundColor: theme.colors.card,
        borderColor: theme.colors.border,
        boxShadow: `0 12px 36px -10px ${theme.colors.primaryGlow}`,
      }}
    >
      {/* 3D Header HUD Bar */}
      <div className="absolute top-0 left-0 right-0 z-10 p-4 md:p-5 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="pointer-events-auto flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center border"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.primary + "40",
            }}
          >
            <Sparkles size={20} style={{ color: theme.colors.primary }} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold tracking-wide" style={{ color: theme.colors.text }}>
                3D Truth Hologram
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full border"
                style={{
                  backgroundColor: theme.colors.primary + "15",
                  borderColor: theme.colors.primary + "30",
                  color: theme.colors.primary,
                }}
              >
                WebGL Live Orbit
              </span>
            </div>
            <p className="text-xs" style={{ color: theme.colors.textMuted }}>
              Drag to orbit · Click nodes to inspect forensic audits
            </p>
          </div>
        </div>

        {/* 3D Orbit Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          {/* Verdict Filter */}
          <div className="flex items-center rounded-xl p-1 border text-xs"
            style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }}
          >
            <Filter size={13} className="ml-2 mr-1" style={{ color: theme.colors.textMuted }} />
            <select
              value={filterVerdict}
              onChange={(e) => setFilterVerdict(e.target.value)}
              className="bg-transparent text-xs py-1 px-1 focus:outline-none cursor-pointer"
              style={{ color: theme.colors.text }}
            >
              <option value="all" className="bg-slate-900 text-white">All Truth Nodes ({TRUTH_NODES_3D.length})</option>
              <option value="supported" className="bg-slate-900 text-emerald-400">Verified Only (🟢)</option>
              <option value="false" className="bg-slate-900 text-red-400">Contradicted / Hoax (🔴)</option>
              <option value="misleading" className="bg-slate-900 text-amber-400">Misleading (🟡)</option>
            </select>
          </div>

          {/* Play/Pause Rotation */}
          <button
            onClick={() => setIsRotating(!isRotating)}
            className="p-2 rounded-xl border flex items-center justify-center transition-all cursor-pointer"
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              color: isRotating ? theme.colors.primary : theme.colors.textMuted,
            }}
            title={isRotating ? "Pause Orbit" : "Resume Orbit"}
          >
            {isRotating ? <Pause size={15} /> : <Play size={15} />}
          </button>
        </div>
      </div>

      {/* Three.js Canvas Container */}
      <div ref={mountRef} className="w-full flex-1 touch-none" />

      {/* Holographic Active Node Inspection HUD Card (Bottom Overlay) */}
      {selectedNode && (
        <div className="absolute bottom-4 left-4 right-4 md:left-6 md:right-auto md:max-w-md z-10 p-4 rounded-xl border backdrop-blur-xl transition-all duration-300"
          style={{
            backgroundColor: theme.colors.surface + "F0",
            borderColor: theme.colors.primary + "60",
            boxShadow: `0 8px 24px -6px ${theme.colors.primaryGlow}`,
          }}
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold border ${getVerdictBadge(selectedNode.verdict).bg}`}>
                {getVerdictBadge(selectedNode.verdict).icon}
                {selectedNode.verdict}
              </span>
              <span className="text-xs font-medium uppercase tracking-wider" style={{ color: theme.colors.textMuted }}>
                #{selectedNode.category}
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs font-mono font-semibold" style={{ color: theme.colors.primary }}>
              <span>{selectedNode.confidence}%</span>
              <span className="text-[10px]" style={{ color: theme.colors.textMuted }}>confidence</span>
            </div>
          </div>

          <h4 className="text-sm md:text-base font-bold leading-snug mb-1" style={{ color: theme.colors.text }}>
            {selectedNode.label}
          </h4>

          <p className="text-xs leading-relaxed mb-3" style={{ color: theme.colors.textMuted }}>
            {selectedNode.explanation}
          </p>

          <div className="flex items-center justify-between pt-2 border-t" style={{ borderColor: theme.colors.border }}>
            <span className="text-[11px]" style={{ color: theme.colors.textMuted }}>
              Claim: "{selectedNode.claim.slice(0, 48)}..."
            </span>
            <button
              onClick={() => onSelectNode?.(selectedNode)}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-transform active:scale-95 cursor-pointer"
              style={{
                backgroundColor: theme.colors.primary,
                color: theme.id === "light" ? "#FFFFFF" : "#0B0E17",
              }}
            >
              <span>Full Audit Report</span>
              <ExternalLink size={12} />
            </button>
          </div>
        </div>
      )}

      {/* Orbit Interaction Guide Pill */}
      <div className="absolute bottom-4 right-4 hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[11px] pointer-events-none"
        style={{
          backgroundColor: theme.colors.surface + "A0",
          borderColor: theme.colors.border,
          color: theme.colors.textMuted,
        }}
      >
        <RotateCw size={11} className="animate-spin" />
        <span>Click & drag to rotate 3D cluster</span>
      </div>
    </div>
  );
};
