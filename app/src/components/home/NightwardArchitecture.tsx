import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { TopNotchedChrome } from "@/components/layout/PageHeroFrame";

const HERO_VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261205_061330_6f7ef758-7bc7-48b9-a65e-31c47deb6927.mp4";
const HERO_POSTER_URL =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261205_061154_818fb339-eea3-4c90-abc3-5274eb8ef6c2.png&w=1080&q=85";
const ICONS_VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261205_061337_fd48b3f8-6b0c-40d8-91f0-27bb47dada0f.mp4";
const ICONS_POSTER_URL =
  "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261205_061158_b9af0310-4271-49f3-9dbf-bd3b6c4adfad.png&w=1600&q=85";

const PRACTICE_PILLARS = [
  { label: "Cyber Security", tag: "SOC & SIEM", to: "/courses/cyber-security" },
  { label: "Ethical Hacking", tag: "Red Team", to: "/courses/ethical-hacking" },
  { label: "VAPT Audits", tag: "Compliance", to: "/services/vapt-services" },
  { label: "OWASP & OSINT", tag: "API Testing", to: "/services/owasp-osint" },
  { label: "Full-Stack", tag: "React & Node", to: "/courses/full-stack-development" },
  { label: "Applied AI", tag: "PyTorch & RAG", to: "/courses/artificial-intelligence" },
];

const SERVICE_CARDS = [
  {
    num: "/01",
    title: "Offensive & SOC labs",
    desc: "Penetration testing, SIEM triage, OWASP Top 10, and hands-on incident response.",
    to: "/courses/cyber-security",
    cropX: 109,
    cls: "p1",
    twoLine: false,
  },
  {
    num: "/02",
    title: "Compliance & VAPT audits",
    desc: "Vulnerability scans and prioritized patch plans without guesswork.",
    to: "/services/vapt-services",
    cropX: 690,
    cls: "p2",
    twoLine: true,
  },
  {
    num: "/03",
    title: "Mentored internships",
    desc: "4 to 24 week cohorts with real project milestones and verified certification.",
    to: "/internships",
    cropX: 1280,
    cls: "p3",
    twoLine: false,
  },
];

const E_SEC = 4.0;
const X_SEC = 0.2;
const PLAYBACK_RATE = 1.04;

class LoopPair {
  active: HTMLVideoElement;
  idle: HTMLVideoElement;
  fading = false;
  w = 0;
  private onUpdate?: (pair: LoopPair) => void;
  private onMetaActive: () => void;
  private onMetaIdle: () => void;

  constructor(vA: HTMLVideoElement, vB: HTMLVideoElement, onUpdate?: (pair: LoopPair) => void) {
    this.active = vA;
    this.idle = vB;
    this.onUpdate = onUpdate;
    this.onMetaActive = () => {
      vA.playbackRate = PLAYBACK_RATE;
    };
    this.onMetaIdle = () => {
      vB.playbackRate = PLAYBACK_RATE;
    };
    vA.playbackRate = PLAYBACK_RATE;
    vB.playbackRate = PLAYBACK_RATE;
    vA.addEventListener("loadedmetadata", this.onMetaActive);
    vB.addEventListener("loadedmetadata", this.onMetaIdle);
  }

  start(reducedMotion: boolean) {
    this.active.currentTime = 0;
    this.idle.currentTime = 0;
    if (reducedMotion) {
      this.active.pause();
      this.idle.pause();
      this.onUpdate?.(this);
      return;
    }
    this.active.play().catch(() => {});
    this.onUpdate?.(this);
  }

  tick(reducedMotion: boolean) {
    if (reducedMotion) return;
    if (!this.fading && this.active.paused && !this.active.ended) {
      this.active.play().catch(() => {});
    }
    if (!this.fading && (this.active.currentTime >= E_SEC || this.active.ended)) {
      this.fading = true;
      this.w = 0;
      this.idle.currentTime = 0;
      this.idle.playbackRate = PLAYBACK_RATE;
      this.idle.play().catch(() => {});
    }
    if (this.fading) {
      this.w = Math.min(1, Math.max(0, this.idle.currentTime / X_SEC));
      if (this.idle.currentTime >= X_SEC || this.active.ended) {
        this.active.pause();
        this.active.currentTime = 0;
        const prev = this.active;
        this.active = this.idle;
        this.idle = prev;
        this.fading = false;
        this.w = 0;
      }
    }
    this.onUpdate?.(this);
  }

  dispose() {
    this.active.pause();
    this.idle.pause();
    this.active.removeEventListener("loadedmetadata", this.onMetaActive);
    this.idle.removeEventListener("loadedmetadata", this.onMetaIdle);
  }
}

const VS_SRC = `
  attribute vec2 aPos;
  varying vec2 vUv;
  void main() {
    vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
    gl_Position = vec4(aPos, 0.0, 1.0);
  }
`;

const FS_SRC = `
  precision mediump float;
  uniform sampler2D uTexA;
  uniform sampler2D uTexB;
  uniform vec4 uCrop;
  uniform float uMix;
  varying vec2 vUv;
  void main() {
    vec2 t = uCrop.xy + vUv * uCrop.zw;
    vec3 cA = texture2D(uTexA, t).rgb;
    vec3 cB = texture2D(uTexB, t).rgb;
    vec3 c = mix(cA, cB, uMix);
    vec3 bg = vec3(0.059, 0.045, 0.118);
    float a = smoothstep(0.03, 0.15, distance(c, bg));
    vec3 f = a > 0.001 ? clamp((c - bg * (1.0 - a)) / a, 0.0, 1.0) : vec3(0.0);
    gl_FragColor = vec4(f * a, a);
  }
`;

function stepsToKeyframes(steps: number[], buildTransform: (f: number) => string) {
  const total = steps.reduce((a, b) => a + b, 0);
  let acc = 0;
  const frames = [{ transform: buildTransform(0) }];
  for (const s of steps) {
    acc += s;
    frames.push({ transform: buildTransform(acc / total) });
  }
  return frames;
}

export function NightwardArchitecture() {
  const [liveTelemetry, setLiveTelemetry] = useState(true);
  const [activeCardIdx, setActiveCardIdx] = useState<number | null>(null);

  const heroVidARef = useRef<HTMLVideoElement>(null);
  const heroVidBRef = useRef<HTMLVideoElement>(null);
  const iconVidARef = useRef<HTMLVideoElement>(null);
  const iconVidBRef = useRef<HTMLVideoElement>(null);

  const partnersPanelRef = useRef<HTMLElement>(null);
  const servicesPanelRef = useRef<HTMLElement>(null);
  const marqueeTrackRef = useRef<HTMLDivElement>(null);
  const marqueeBaseRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const canvasRefs = useRef<Array<HTMLCanvasElement | null>>([]);

  useEffect(() => {
    const root = document.documentElement;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timers: number[] = [];

    let unit = 1;
    let marqueeSetWidth = 0;

    const updateUnitAndMarquee = () => {
      const cw = root.clientWidth;
      const ch = window.innerHeight;
      unit = cw > 820 ? Math.min(cw / 1440, Math.max(0.76, ch / 880)) : Math.min(cw / 390, 1.5);
      const track = marqueeTrackRef.current;
      const base = marqueeBaseRef.current;
      if (track && base && track.children[1]) {
        const second = track.children[1] as HTMLElement;
        marqueeSetWidth = second.offsetLeft - base.offsetLeft;
      }
    };
    updateUnitAndMarquee();
    window.addEventListener("resize", updateUnitAndMarquee);

    // Video loops
    const hA = heroVidARef.current;
    const hB = heroVidBRef.current;
    const iA = iconVidARef.current;
    const iB = iconVidBRef.current;

    const heroLoop =
      hA && hB
        ? new LoopPair(hA, hB, (lp) => {
            lp.active.style.opacity = "1";
            lp.active.style.zIndex = "1";
            lp.idle.style.zIndex = "2";
            lp.idle.style.opacity = String(lp.fading ? lp.w : 0);
          })
        : null;

    const iconsLoop = iA && iB ? new LoopPair(iA, iB) : null;
    heroLoop?.start(reduceMotion);
    iconsLoop?.start(reduceMotion);

    // WebGL 1 icon sheets
    const glContexts = canvasRefs.current.map((canvas, idx) => {
      if (!canvas) return null;
      const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
      if (!gl) return null;

      const compile = (type: number, src: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        return shader;
      };

      const vs = compile(gl.VERTEX_SHADER, VS_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FS_SRC);
      const prog = gl.createProgram();
      if (!vs || !fs || !prog) return null;

      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

      const aPos = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      const mkTex = (slot: number) => {
        const tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + slot);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        return tex;
      };

      const texA = mkTex(0);
      const texB = mkTex(1);
      const cropX = SERVICE_CARDS[idx].cropX;
      gl.uniform1i(gl.getUniformLocation(prog, "uTexA"), 0);
      gl.uniform1i(gl.getUniformLocation(prog, "uTexB"), 1);
      gl.uniform4f(gl.getUniformLocation(prog, "uCrop"), cropX / 1920, 282 / 1080, 520 / 1920, 520 / 1080);
      const uMix = gl.getUniformLocation(prog, "uMix");
      let drawnOnce = false;

      return {
        draw(force: boolean) {
          if (!iconsLoop) return;
          const rect = canvas.getBoundingClientRect();
          if (!force && (rect.bottom < -50 || rect.top > window.innerHeight + 50)) return;
          const vidA = iconsLoop.active;
          const vidB = iconsLoop.w > 0 ? iconsLoop.idle : iconsLoop.active;
          if (vidA.readyState < 2) return;

          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const wPx = Math.max(1, Math.round(rect.width * dpr));
          const hPx = Math.max(1, Math.round(rect.height * dpr));
          if (canvas.width !== wPx || canvas.height !== hPx) {
            canvas.width = wPx;
            canvas.height = hPx;
            gl.viewport(0, 0, wPx, hPx);
          }

          gl.useProgram(prog);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, texA);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vidA);

          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, texB);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, vidB);

          gl.uniform1f(uMix, iconsLoop.w);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

          if (!drawnOnce) {
            drawnOnce = true;
            canvas.classList.add("live");
          }
        },
        dispose() {
          if (texA) gl.deleteTexture(texA);
          if (texB) gl.deleteTexture(texB);
          if (buf) gl.deleteBuffer(buf);
          gl.deleteProgram(prog);
          gl.deleteShader(vs);
          gl.deleteShader(fs);
        },
      };
    });

    const drawAllIcons = (force: boolean) => {
      glContexts.forEach((ctx) => ctx?.draw(force));
    };

    const onReducedLoaded = () => drawAllIcons(true);
    const onReducedScroll = () => drawAllIcons(false);
    if (reduceMotion && iA) {
      iA.addEventListener("loadeddata", onReducedLoaded, { once: true });
      window.addEventListener("scroll", onReducedScroll, { passive: true });
    }

    // WAAPI reveal curves matching measured frame deltas
    let partnersTriggered = false;
    let servicesTitleTriggered = false;
    const cardTriggered = SERVICE_CARDS.map(() => false);

    const partnersPanel = partnersPanelRef.current;
    const servicesPanel = servicesPanelRef.current;

    const initHidden = (panel: HTMLElement | null) => {
      if (!panel || reduceMotion) return;
      const head = panel.querySelector(".nw-panel-head") as HTMLElement | null;
      const desc = panel.querySelector(".nw-panel-desc") as HTMLElement | null;
      const link = panel.querySelector(".nw-panel-link") as HTMLElement | null;
      if (head) head.style.visibility = "hidden";
      if (desc) desc.style.opacity = "0";
      if (link) link.style.opacity = "0";
    };

    initHidden(partnersPanel);
    initHidden(servicesPanel);
    if (!reduceMotion) {
      cardRefs.current.forEach((c) => {
        if (c) c.style.visibility = "hidden";
      });
    }

    const triggerTitle = (panel: HTMLElement | null, delay = 0) => {
      if (!panel || reduceMotion) return;
      const head = panel.querySelector(".nw-panel-head") as HTMLElement | null;
      const desc = panel.querySelector(".nw-panel-desc") as HTMLElement | null;
      const link = panel.querySelector(".nw-panel-link") as HTMLElement | null;

      const tFrames = stepsToKeyframes(
        [13, 63, 69, 66, 57, 47, 40, 32, 26, 22, 17, 13, 10, 7, 5, 3, 1],
        (f) => `translateX(${(-491 * (1 - f)) * unit}px)`
      );

      timers.push(
        window.setTimeout(() => {
          if (!head) return;
          head.style.visibility = "visible";
          head.animate(tFrames, { duration: 530, easing: "linear", fill: "backwards" });
        }, delay)
      );

      if (desc) {
        desc.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 650,
          easing: "linear",
          delay: delay + 330,
          fill: "both",
        });
      }
      if (link) {
        link.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 650,
          easing: "linear",
          delay: delay + 450,
          fill: "both",
        });
      }
    };

    const triggerCard = (card: HTMLElement | null, delay: number, distMult: number) => {
      if (!card || reduceMotion) return;
      const cFrames = stepsToKeyframes(
        [87, 71, 61, 51, 42, 34, 28, 21, 17, 13, 9, 6, 5, 2, 1],
        (f) => `translateY(${448 * distMult * (1 - f) * unit}px)`
      );
      timers.push(
        window.setTimeout(() => {
          card.style.visibility = "visible";
          card.animate(cFrames, { duration: 550, easing: "linear", fill: "backwards" });
        }, delay)
      );
    };

    let marqueeX = 0;
    let prevNow = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      rafId = window.requestAnimationFrame(frame);
      const dt = Math.min(100, Math.max(0, now - prevNow));
      prevNow = now;

      if (!reduceMotion) {
        heroLoop?.tick(reduceMotion);
        iconsLoop?.tick(reduceMotion);
        drawAllIcons(false);

        const track = marqueeTrackRef.current;
        if (track) {
          marqueeX -= (90 * unit * dt) / 1000;
          if (marqueeSetWidth > 0 && marqueeX <= -marqueeSetWidth) {
            marqueeX += marqueeSetWidth;
          }
          track.style.transform = `translate3d(${marqueeX}px, 0, 0)`;
        }

        const vh = window.innerHeight;
        const small = root.clientWidth <= 820;

        if (!partnersTriggered && partnersPanel && partnersPanel.getBoundingClientRect().top <= vh * (small ? 0.65 : 0.3)) {
          partnersTriggered = true;
          triggerTitle(partnersPanel, 0);
        }

        if (!small) {
          if (!servicesTitleTriggered && servicesPanel && servicesPanel.getBoundingClientRect().top <= vh * 0.3) {
            servicesTitleTriggered = true;
            triggerCard(cardRefs.current[0], 0, 1);
            triggerTitle(servicesPanel, 270);
            triggerCard(cardRefs.current[1], 333, 1);
            triggerCard(cardRefs.current[2], 667, 1);
            cardTriggered[0] = cardTriggered[1] = cardTriggered[2] = true;
          }
        } else {
          if (!servicesTitleTriggered && servicesPanel && servicesPanel.getBoundingClientRect().top <= vh * 0.65) {
            servicesTitleTriggered = true;
            triggerTitle(servicesPanel, 0);
          }
          cardRefs.current.forEach((c, idx) => {
            if (!cardTriggered[idx] && c && c.getBoundingClientRect().top <= vh * 0.94) {
              cardTriggered[idx] = true;
              triggerCard(c, 0, 1.2);
            }
          });
        }
      }
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      window.removeEventListener("resize", updateUnitAndMarquee);
      window.removeEventListener("scroll", onReducedScroll);
      heroLoop?.dispose();
      iconsLoop?.dispose();
      glContexts.forEach((ctx) => ctx?.dispose());
    };
  }, []);

  return (
    <div data-telemetry={liveTelemetry ? "on" : "off"}>
      {/* Hidden decoded feed videos feeding the WebGL card icons */}
      <video
        ref={iconVidARef}
        className="nw-feed-video"
        muted
        playsInline
        preload="auto"
        crossOrigin="anonymous"
        aria-hidden="true"
        poster={ICONS_POSTER_URL}
        src={ICONS_VIDEO_URL}
      />
      <video
        ref={iconVidBRef}
        className="nw-feed-video"
        muted
        playsInline
        preload="auto"
        crossOrigin="anonymous"
        aria-hidden="true"
        poster={ICONS_POSTER_URL}
        src={ICONS_VIDEO_URL}
      />

      {/* SECTION 1: FRAMED NOTCHED HERO STAGE */}
      <section className="nw-hero" aria-labelledby="dss-hero-heading">
        <div className="nw-stage">
          <div className="nw-hero-media" aria-hidden="true">
            <video
              ref={heroVidARef}
              className="nw-hero-vid"
              muted
              playsInline
              preload="auto"
              crossOrigin="anonymous"
              poster={HERO_POSTER_URL}
              src={HERO_VIDEO_URL}
            />
            <video
              ref={heroVidBRef}
              className="nw-hero-vid nw-hero-vid-b"
              muted
              playsInline
              preload="auto"
              crossOrigin="anonymous"
              poster={HERO_POSTER_URL}
              src={HERO_VIDEO_URL}
            />
          </div>

          <div className="nw-hero-copy">
            <h1 id="dss-hero-heading" aria-label="Cyber Defence for Real Teams.">
              <span>Cyber Defence</span>
              <span className="nw-hero-line2" aria-hidden="true">
                <svg className="nw-layers-icon" viewBox="0 0 75 80">
                  <defs>
                    <linearGradient id="dss-slab-bot" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#fbf3b8" />
                      <stop offset="100%" stopColor="#efdc84" />
                    </linearGradient>
                    <linearGradient id="dss-slab-mid" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#8c87ec" />
                      <stop offset="100%" stopColor="#6b66d4" />
                    </linearGradient>
                    <linearGradient id="dss-slab-top" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#c4c1fb" />
                      <stop offset="100%" stopColor="#9e99f0" />
                    </linearGradient>
                  </defs>
                  <polygon points="37.5,72 73,58 73,63 37.5,77 2,63 2,58" fill="#e2cd6c" />
                  <polygon points="37.5,44 73,58 37.5,72 2,58" fill="url(#dss-slab-bot)" />
                  <polygon points="37.5,56 73,42 73,47 37.5,61 2,47 2,42" fill="#5b56c2" />
                  <polygon points="37.5,28 73,42 37.5,56 2,42" fill="url(#dss-slab-mid)" />
                  <polygon points="37.5,36 73,22 73,27 37.5,41 2,27 2,22" fill="#8a85e6" />
                  <polygon points="37.5,8 73,22 37.5,36 2,22" fill="url(#dss-slab-top)" />
                </svg>
                <span>for Real Teams.</span>
              </span>
            </h1>

            <Link className="nw-hero-contact" to="/contact">
              <span className="nw-circle" aria-hidden="true">
                <ArrowRight size={14} />
              </span>
              <span>Contact Us</span>
              <span className="nw-short-rule" aria-hidden="true" />
            </Link>
            <div className="nw-full-rule" aria-hidden="true" />
            <p className="nw-hero-desc">
              Cybersecurity training labs, applied AI cohorts, and audited enterprise VAPT defence.
            </p>
          </div>
        </div>

        <TopNotchedChrome withBottomNotch />

        <div className="nw-crazy-mode">
          <span className="nw-crazy-label" id="dss-telemetry-lbl">
            Live Telemetry
          </span>
          <div className="inline-flex gap-[calc(11*var(--u))]" role="group" aria-labelledby="dss-telemetry-lbl">
            <button
              type="button"
              className="nw-crazy-btn"
              aria-pressed={liveTelemetry}
              onClick={() => setLiveTelemetry(true)}
            >
              On
            </button>
            <button
              type="button"
              className="nw-crazy-btn"
              aria-pressed={!liveTelemetry}
              onClick={() => setLiveTelemetry(false)}
            >
              Off
            </button>
          </div>
        </div>
      </section>

      {/* SECTION 2: PRACTICE DOMAINS & STACKS MARQUEE VAULT PANEL */}
      <section ref={partnersPanelRef} className="nw-panel nw-partners" id="stacks" aria-labelledby="dss-stacks-heading">
        <div className="nw-partners-head nw-panel-head">
          <h2 className="nw-panel-title" id="dss-stacks-heading">
            Core Practice Stacks
          </h2>
        </div>
        <div className="nw-partners-rule" aria-hidden="true" />
        <p className="nw-panel-desc">
          Structured cohorts and consulting audits spanning network defence, web security, full-stack systems, and modern AI pipelines built for operational readiness.
        </p>
        <Link className="nw-panel-link nw-partners-link" to="/courses">
          <span className="nw-circle" aria-hidden="true">
            <ArrowRight size={14} />
          </span>
          <span>Explore all 13 courses</span>
        </Link>

        <div className="nw-marquee">
          <div ref={marqueeTrackRef} className="nw-marquee-track">
            {[0, 1, 2, 3].map((setIdx) => (
              <div
                key={setIdx}
                ref={setIdx === 0 ? marqueeBaseRef : undefined}
                className="nw-marquee-set"
                aria-hidden={setIdx > 0}
              >
                {PRACTICE_PILLARS.map((item) => (
                  <Link
                    key={`${setIdx}-${item.label}`}
                    to={item.to}
                    tabIndex={setIdx > 0 ? -1 : undefined}
                    className="nw-partner-card"
                  >
                    <span className="font-mono text-xs text-terminal-teal">{item.tag}</span>
                    <span className="font-display text-[calc(26*var(--u))] font-semibold tracking-tight text-ink">
                      {item.label}
                    </span>
                  </Link>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 3: 3-PILLAR SERVICE CARDS WITH LIVE WEBGL 3D ICONS */}
      <section ref={servicesPanelRef} className="nw-panel nw-services" id="pillars" aria-labelledby="dss-pillars-heading">
        <div className="nw-services-top">
          <div className="nw-services-head nw-panel-head">
            <h2 className="nw-panel-title" id="dss-pillars-heading">
              How can Dark Space help?
            </h2>
          </div>
          <div className="nw-services-meta">
            <p className="nw-panel-desc">
              From 24/7 lab workflows to proactive VAPT compliance audits, we give engineers and businesses the clarity to secure critical assets and level up skills.
            </p>
            <Link className="nw-panel-link nw-services-link" to="/services">
              <span className="nw-circle" aria-hidden="true">
                <ArrowRight size={14} />
              </span>
              <span>View Services</span>
            </Link>
          </div>
        </div>

        <div className="nw-cards-grid">
          {SERVICE_CARDS.map((card, idx) => {
            const isOn = activeCardIdx === idx;
            return (
              <article
                key={card.num}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                tabIndex={0}
                className={`nw-card ${card.twoLine ? "two-line" : ""} ${isOn ? "on" : ""}`}
                onClick={() => setActiveCardIdx(isOn ? null : idx)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveCardIdx(isOn ? null : idx);
                  }
                }}
              >
                <div className="nw-face nw-face-dark">
                  <div className="nw-card-num">{card.num}</div>
                  <h3>{card.twoLine ? <>Compliance &amp;<br />VAPT audits</> : card.title}</h3>
                  <div className="nw-card-cta">
                    <span className="nw-circle" aria-hidden="true">
                      <ArrowRight size={14} />
                    </span>
                    <span>Learn more</span>
                  </div>
                </div>

                <div className="nw-face nw-face-fill" aria-hidden="true">
                  <div className="nw-card-num">{card.num}</div>
                  <h3>{card.twoLine ? <>Compliance &amp;<br />VAPT audits</> : card.title}</h3>
                  <p className="nw-card-desc">{card.desc}</p>
                  <Link className="nw-card-cta" to={card.to} tabIndex={-1} onClick={(e) => e.stopPropagation()}>
                    <span className="nw-circle" aria-hidden="true">
                      <ArrowRight size={14} />
                    </span>
                    <span>Learn more</span>
                  </Link>
                </div>

                <canvas
                  ref={(el) => {
                    canvasRefs.current[idx] = el;
                  }}
                  className={`nw-icon-gl ${card.cls}`}
                  aria-hidden="true"
                />
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
