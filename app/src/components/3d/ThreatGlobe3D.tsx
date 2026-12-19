import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { cn } from "@/lib/utils";

type ThreatCode = "ALL" | "OAS" | "ODS" | "MAV" | "WAV" | "IDS" | "VULN";

interface VectorMeta {
  code: Exclude<ThreatCode, "ALL">;
  label: string;
  hex: string;
  colorNum: number;
  basePct: number;
}

const THREAT_VECTORS: VectorMeta[] = [
  { code: "OAS", label: "On-Access Scan", hex: "#ff4d57", colorNum: 0xff4d57, basePct: 82 },
  { code: "ODS", label: "On-Demand Scan", hex: "#2dd4bf", colorNum: 0x2dd4bf, basePct: 64 },
  { code: "MAV", label: "Mail Anti-Virus", hex: "#9b8cff", colorNum: 0x9b8cff, basePct: 48 },
  { code: "WAV", label: "Web Anti-Virus", hex: "#fbbf24", colorNum: 0xfbbf24, basePct: 38 },
  { code: "IDS", label: "Intrusion Detection", hex: "#22c55e", colorNum: 0x22c55e, basePct: 59 },
  { code: "VULN", label: "Vulnerability Scan", hex: "#c2c5d0", colorNum: 0xc2c5d0, basePct: 73 },
];

const CITIES = [
  { lat: 38.9, lng: -77.0, name: "United States" },
  { lat: 55.75, lng: 37.6, name: "Russia" },
  { lat: 39.9, lng: 116.4, name: "China" },
  { lat: 51.5, lng: -0.12, name: "United Kingdom" },
  { lat: 35.67, lng: 139.65, name: "Japan" },
  { lat: 28.61, lng: 77.2, name: "India" },
  { lat: -23.55, lng: -46.63, name: "Brazil" },
  { lat: 52.52, lng: 13.4, name: "Germany" },
  { lat: 48.85, lng: 2.35, name: "France" },
  { lat: -33.86, lng: 151.2, name: "Australia" },
  { lat: 37.56, lng: 126.97, name: "South Korea" },
  { lat: 1.35, lng: 103.82, name: "Singapore" },
];

const LAND_BOXES: Array<[number, number, number, number]> = [
  [18, 68, -135, -55],
  [-52, 12, -78, -35],
  [36, 70, -10, 42],
  [-34, 35, -17, 50],
  [8, 68, 42, 145],
  [-38, -12, 114, 152],
];

function isApproxLand(lat: number, lng: number): boolean {
  return LAND_BOXES.some(([minLat, maxLat, minLng, maxLng]) => {
    if (lat < minLat || lat > maxLat || lng < minLng || lng > maxLng) return false;
    return Math.sin(lat * 0.28) * Math.cos(lng * 0.22) > -0.45;
  });
}

function latLngToVec3(lat: number, lng: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -(radius * Math.sin(phi) * Math.cos(theta)),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

export function ThreatGlobe3D() {
  const mountRef = useRef<HTMLDivElement>(null);
  const activeVectorRef = useRef<ThreatCode>("ALL");

  const [activeVector, setActiveVector] = useState<ThreatCode>("ALL");
  const [istTime, setIstTime] = useState("00:00:00 IST");
  const [detections, setDetections] = useState(28401933);
  const [barWidths, setBarWidths] = useState<Record<string, number>>(() =>
    Object.fromEntries(THREAT_VECTORS.map((v) => [v.code, v.basePct]))
  );
  const [leaderboard, setLeaderboard] = useState<Array<[string, number]>>([
    ["Russia", 54201],
    ["China", 43210],
    ["United States", 38102],
    ["Germany", 29011],
    ["India", 21098],
    ["Brazil", 18432],
  ]);
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    activeVectorRef.current = activeVector;
  }, [activeVector]);

  useEffect(() => {
    const updateClock = () => {
      const formatted = new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour12: true,
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      setIstTime(`${formatted} IST`);
    };
    updateClock();
    const clockTimer = window.setInterval(updateClock, 1000);

    const statsTimer = window.setInterval(() => {
      setDetections((d) => d + Math.floor(Math.random() * 14) + 2);
      setBarWidths((prev) => {
        const next = { ...prev };
        for (const v of THREAT_VECTORS) {
          next[v.code] = Math.max(22, Math.min(92, v.basePct + Math.floor(Math.random() * 24 - 12)));
        }
        return next;
      });
      setLeaderboard((prev) => {
        const copy = prev.map(([k, val]) => [k, val + (Math.random() > 0.55 ? Math.floor(Math.random() * 6) : 0)] as [string, number]);
        return copy.sort((a, b) => b[1] - a[1]);
      });
    }, 1200);

    return () => {
      window.clearInterval(clockTimer);
      window.clearInterval(statsTimer);
    };
  }, []);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let renderer: THREE.WebGLRenderer;

    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglError(true);
      return;
    }

    const w = container.clientWidth || 720;
    const h = container.clientHeight || 580;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 100);
    const fitGlobeCamera = (cw: number, ch: number) => {
      const aspect = cw / Math.max(ch, 1);
      camera.aspect = aspect;
      camera.position.set(0, 0.25, aspect < 1 ? 5.2 / Math.max(aspect, 0.72) : 5.2);
      camera.updateProjectionMatrix();
    };
    fitGlobeCamera(w, h);

    const globeGroup = new THREE.Group();
    scene.add(globeGroup);

    const R = 1.92;

    scene.add(new THREE.AmbientLight(0xd8e0f0, 0.45));
    const keyLight = new THREE.DirectionalLight(0xf4f4f6, 1.5);
    keyLight.position.set(5, 3, 5);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x2dd4bf, 1.4);
    rimLight.position.set(-5, -2, 2);
    scene.add(rimLight);

    const sphereGeo = new THREE.SphereGeometry(R * 0.99, 48, 48);
    const sphereMat = new THREE.MeshStandardMaterial({
      color: 0x0d1220,
      emissive: 0x060912,
      roughness: 0.82,
      metalness: 0.15,
    });
    globeGroup.add(new THREE.Mesh(sphereGeo, sphereMat));

    const atmoGeo = new THREE.SphereGeometry(R * 1.11, 48, 48);
    const atmoUniforms = {
      uGlowColor: { value: new THREE.Color(0x2dd4bf) },
    };
    const atmoMat = new THREE.ShaderMaterial({
      uniforms: atmoUniforms,
      vertexShader: `
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vNormal = normalize(normalMatrix * normal);
          vViewPos = -mv.xyz;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: `
        uniform vec3 uGlowColor;
        varying vec3 vNormal;
        varying vec3 vViewPos;
        void main() {
          float rim = pow(0.68 - max(dot(normalize(vNormal), normalize(vViewPos)), 0.0), 2.5);
          gl_FragColor = vec4(uGlowColor, clamp(rim * 0.88, 0.0, 0.72));
        }
      `,
      side: THREE.BackSide,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    globeGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

    const wireGeo = new THREE.SphereGeometry(R, 30, 20);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x283047,
      wireframe: true,
      transparent: true,
      opacity: 0.55,
    });
    globeGroup.add(new THREE.Mesh(wireGeo, wireMat));

    // Outer orbital telemetry ring around Earth
    const orbitRingGeo = new THREE.TorusGeometry(R * 1.2, 0.011, 10, 128);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: 0xff4d57,
      transparent: true,
      opacity: 0.52,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing.rotation.set(Math.PI / 2.6, 0.25, 0);
    globeGroup.add(orbitRing);

    const landCoords: number[] = [];
    for (let lat = -76; lat <= 78; lat += 3) {
      const step = Math.max(3, Math.round(3 / Math.max(0.25, Math.cos((lat * Math.PI) / 180))));
      for (let lng = -180; lng < 180; lng += step) {
        if (isApproxLand(lat, lng)) {
          const p = latLngToVec3(lat, lng, R * 1.006);
          landCoords.push(p.x, p.y, p.z);
        }
      }
    }
    const landGeo = new THREE.BufferGeometry();
    landGeo.setAttribute("position", new THREE.Float32BufferAttribute(landCoords, 3));
    const landMat = new THREE.PointsMaterial({
      color: 0xd0d7ec,
      size: 0.044,
      transparent: true,
      opacity: 0.9,
    });
    globeGroup.add(new THREE.Points(landGeo, landMat));

    const cityGeo = new THREE.SphereGeometry(0.042, 12, 12);
    const cityMat = new THREE.MeshBasicMaterial({ color: 0xff4d57 });
    const beaconRingGeo = new THREE.RingGeometry(0.06, 0.095, 20);
    const beaconRingMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.55,
    });
    for (const c of CITIES) {
      const pos = latLngToVec3(c.lat, c.lng, R * 1.015);
      const m = new THREE.Mesh(cityGeo, cityMat);
      m.position.copy(pos);
      globeGroup.add(m);

      const halo = new THREE.Mesh(beaconRingGeo, beaconRingMat);
      halo.position.copy(pos.clone().multiplyScalar(1.004));
      halo.lookAt(pos.clone().multiplyScalar(2));
      globeGroup.add(halo);
    }

    const arcsGroup = new THREE.Group();
    globeGroup.add(arcsGroup);

    interface ActiveArc {
      line: THREE.Line;
      geo: THREE.BufferGeometry;
      mat: THREE.LineBasicMaterial;
      ring: THREE.Mesh;
      ringGeo: THREE.RingGeometry;
      ringMat: THREE.MeshBasicMaterial;
      vector: Exclude<ThreatCode, "ALL">;
      progress: number;
    }

    const activeArcs: ActiveArc[] = [];
    const totalPoints = 48;

    const spawnArc = (initialProgress = 0) => {
      const src = CITIES[Math.floor(Math.random() * CITIES.length)];
      let dst = CITIES[Math.floor(Math.random() * CITIES.length)];
      while (dst.name === src.name) dst = CITIES[Math.floor(Math.random() * CITIES.length)];

      const vec =
        activeVectorRef.current === "ALL"
          ? THREAT_VECTORS[Math.floor(Math.random() * THREAT_VECTORS.length)]
          : THREAT_VECTORS.find((v) => v.code === activeVectorRef.current) || THREAT_VECTORS[0];

      const p1 = latLngToVec3(src.lat, src.lng, R * 1.01);
      const p2 = latLngToVec3(dst.lat, dst.lng, R * 1.01);
      const mid = p1.clone().add(p2).multiplyScalar(0.5);
      const dist = p1.distanceTo(p2);
      mid.normalize().multiplyScalar(R + 0.35 + dist * 0.28);

      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      const pts = curve.getPoints(totalPoints);
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const initHead = Math.max(2, Math.floor(initialProgress * totalPoints));
      geo.setDrawRange(Math.max(0, initHead - 22), initHead);

      const mat = new THREE.LineBasicMaterial({
        color: vec.colorNum,
        transparent: true,
        opacity: 0.95,
      });
      const line = new THREE.Line(geo, mat);
      arcsGroup.add(line);

      const ringGeo = new THREE.RingGeometry(0.03, 0.065, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: vec.colorNum,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.copy(p2);
      ring.lookAt(p2.clone().multiplyScalar(2));
      arcsGroup.add(ring);

      activeArcs.push({ line, geo, mat, ring, ringGeo, ringMat, vector: vec.code, progress: initialProgress });
    };

    for (const seed of [0.22, 0.38, 0.52, 0.66, 0.78, 0.88, 0.44, 0.92, 0.31]) spawnArc(seed);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velY = 0;
    let velX = 0;
    let isVisible = true;
    let isTabActive = typeof document !== "undefined" ? !document.hidden : true;
    let rafId = 0;
    let frameTick = 0;

    const onVisibility = () => {
      isTabActive = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      velY = (e.clientX - lastX) * 0.0045;
      velX = (e.clientY - lastY) * 0.0035;
      globeGroup.rotation.y += velY;
      globeGroup.rotation.x = Math.max(-0.8, Math.min(0.8, globeGroup.rotation.x + velX));
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onUp = () => {
      dragging = false;
    };

    container.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);

    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const cw = container.clientWidth || 720;
      const ch = container.clientHeight || 580;
      fitGlobeCamera(cw, ch);
      renderer.setSize(cw, ch);
    });
    resizeObserver.observe(container);

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      if (!isVisible || !isTabActive) return;

      if (!dragging && !reduceMotion) {
        globeGroup.rotation.y += 0.0024 + velY * 0.92;
        velY *= 0.92;
        velX *= 0.92;
      }

      frameTick += 1;
      if (!reduceMotion && frameTick % 26 === 0 && activeArcs.length < 16) {
        spawnArc();
      }

      const filter = activeVectorRef.current;
      const targetAtmo =
        filter === "ALL"
          ? 0x2dd4bf
          : (THREAT_VECTORS.find((v) => v.code === filter)?.colorNum ?? 0x2dd4bf);
      atmoUniforms.uGlowColor.value.lerp(new THREE.Color(targetAtmo), 0.08);
      if (!reduceMotion) orbitRing.rotation.z += 0.002;

      for (let i = activeArcs.length - 1; i >= 0; i -= 1) {
        const arc = activeArcs[i];
        arc.progress += reduceMotion ? 0 : 0.014;

        const dimmed = filter !== "ALL" && arc.vector !== filter;
        arc.mat.opacity = dimmed ? 0.14 : 0.95;

        if (arc.progress < 1) {
          const head = Math.floor(arc.progress * totalPoints);
          const tail = Math.max(0, head - 20);
          arc.geo.setDrawRange(tail, Math.max(2, head - tail));
        } else if (arc.progress < 1.5) {
          const impactT = (arc.progress - 1) / 0.5;
          arc.geo.setDrawRange(totalPoints - 6, 6);
          arc.mat.opacity = (1 - impactT) * (dimmed ? 0.14 : 0.95);
          const scale = 1 + impactT * 2.2;
          arc.ring.scale.set(scale, scale, scale);
          arc.ringMat.opacity = (1 - impactT) * (dimmed ? 0.2 : 0.85);
        } else {
          arcsGroup.remove(arc.line);
          arcsGroup.remove(arc.ring);
          arc.geo.dispose();
          arc.mat.dispose();
          arc.ringGeo.dispose();
          arc.ringMat.dispose();
          activeArcs.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    };

    if (reduceMotion) {
      activeArcs.forEach((a) => a.geo.setDrawRange(0, totalPoints));
      renderer.render(scene, camera);
    } else {
      animate();
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      resizeObserver.disconnect();
      container.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      document.removeEventListener("visibilitychange", onVisibility);
      activeArcs.forEach((a) => {
        a.geo.dispose();
        a.mat.dispose();
        a.ringGeo.dispose();
        a.ringMat.dispose();
      });
      sphereGeo.dispose();
      sphereMat.dispose();
      atmoGeo.dispose();
      atmoMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      orbitRingGeo.dispose();
      orbitRingMat.dispose();
      landGeo.dispose();
      landMat.dispose();
      cityGeo.dispose();
      cityMat.dispose();
      beaconRingGeo.dispose();
      beaconRingMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <section
      id="threat-globe"
      aria-labelledby="threat-map-heading"
      className="dss-vault-panel relative py-10 lg:min-h-[calc(100dvh-30px)] lg:py-12"
    >
      <div className="mx-auto max-w-7xl px-6 sm:px-10 lg:px-14">
        <div className="flex flex-col justify-between gap-4 border-b border-white/20 pb-5 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <h2
              id="threat-map-heading"
              className="font-display text-3xl font-medium tracking-[-0.04em] text-ink sm:text-5xl"
            >
              Live Threat Intelligence
            </h2>
            <p className="mt-2 text-sm text-ink-muted sm:text-base">
              Real-time simulated global telemetry illustrating the offensive and defensive vectors our trainees investigate across SOC and VAPT labs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
            <span className="rounded-full border border-hairline bg-surface px-4 py-1.5 text-ink-muted">
              {istTime}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-signal-red/40 bg-signal-soft px-4 py-1.5 text-signal-red">
              <span className="size-1.5 rounded-full bg-signal-red" aria-hidden="true" />
              {detections.toLocaleString("en-IN")} Detections (Simulated)
            </span>
          </div>
        </div>

        {/* Sweeping Full-Width 3D Globe Stage with Floating Aerospace HUDs */}
        <div className="relative mt-6 min-h-[460px] lg:h-[500px]">
          <div className="relative h-[420px] w-full sm:h-[500px] lg:absolute lg:inset-0 lg:h-full">
            {webglError ? (
              <div className="flex h-full items-center justify-center text-sm text-ink-subtle">
                3D WebGL view is unavailable in this browser context.
              </div>
            ) : (
              <div
                ref={mountRef}
                className="size-full touch-pan-y cursor-grab active:cursor-grabbing"
                role="img"
                aria-label="Interactive 3D threat intelligence globe. Drag to orbit."
              />
            )}
          </div>

          {/* Left Floating Vector HUD */}
          <aside className="mt-4 border border-hairline bg-surface/85 p-5 backdrop-blur-md lg:absolute lg:left-0 lg:top-8 lg:mt-0 lg:w-72">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-ink">Attack Vectors</h3>
              {activeVector !== "ALL" && (
                <button
                  type="button"
                  onClick={() => setActiveVector("ALL")}
                  className="text-xs font-medium text-signal-red hover:underline cursor-pointer"
                >
                  Show all
                </button>
              )}
            </div>
            <div className="mt-4 space-y-2.5">
              {THREAT_VECTORS.map((vec) => {
                const selected = activeVector === vec.code;
                return (
                  <button
                    key={vec.code}
                    type="button"
                    onClick={() => setActiveVector(selected ? "ALL" : vec.code)}
                    className={cn(
                      "w-full rounded-sm border px-3 py-2 text-left transition-[border-color,background-color] duration-150 cursor-pointer",
                      selected
                        ? "border-signal-red bg-surface-elevated"
                        : "border-hairline/70 bg-canvas/50 hover:border-hairline-strong"
                    )}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-semibold" style={{ color: vec.hex }}>
                        {vec.code}
                      </span>
                      <span className="text-ink-muted">{vec.label}</span>
                    </div>
                    <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-surface-card">
                      <div
                        className="h-full w-full origin-left rounded-full transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                        style={{
                          transform: `scaleX(${(barWidths[vec.code] ?? vec.basePct) / 100})`,
                          backgroundColor: vec.hex,
                        }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Right Floating Region Leaderboard HUD */}
          <aside className="mt-4 border border-hairline bg-surface/85 p-5 backdrop-blur-md lg:absolute lg:right-0 lg:top-8 lg:mt-0 lg:w-68">
            <h3 className="text-sm font-semibold text-ink">Targeted Regions</h3>
            <p className="mt-0.5 text-xs text-ink-subtle">Simulated telemetry feed</p>
            <ul className="mt-3 divide-y divide-hairline/70">
              {leaderboard.map(([country, count], idx) => (
                <li key={country} className="flex items-center justify-between py-2.5 text-xs sm:text-sm">
                  <span className="flex items-center gap-2.5 text-ink-muted">
                    <span className="w-4 font-mono text-xs text-ink-subtle tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="font-medium text-ink">{country}</span>
                  </span>
                  <span className="font-mono text-xs text-signal-red tabular-nums">
                    {count.toLocaleString("en-IN")}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-hairline pt-2.5 text-xs text-ink-subtle">
              Drag globe to orbit
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
