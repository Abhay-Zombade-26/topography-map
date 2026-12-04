import { useRef, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { gsap } from "gsap";

/* ═══════════════════════════════════════════════════════════════
   OPTIMIZED LIQUID PAINT REVEAL + MAGNETIC TYPOGRAPHY
   ═══════════════════════════════════════════════════════════════ */

interface BrushPoint {
  x: number;
  y: number;
  radius: number;
  alpha: number;
  seed: number;
}

const SCALE = 0.45; // 0.45x downsampled mask canvas for lightweight execution

function useBrushMask(
  containerRef: React.RefObject<HTMLElement | null>,
  invertedLayerRef: React.RefObject<HTMLDivElement | null>
) {
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stampCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointsRef = useRef<BrushPoint[]>([]);
  const lastMouseRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const isRunningRef = useRef<boolean>(false);
  const isIntersectingRef = useRef<boolean>(false);
  const sizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const lastUrlRef = useRef<string | null>(null);
  const lastRenderTimeRef = useRef<number>(0);

  const syncSize = useCallback(() => {
    const canvas = maskCanvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const rect = container.getBoundingClientRect();
    const w = Math.max(10, Math.round(rect.width * SCALE));
    const h = Math.max(10, Math.round(rect.height * SCALE));

    canvas.width = w;
    canvas.height = h;
    sizeRef.current = { w, h };
  }, [containerRef]);

  useEffect(() => {
    // Only run on fine-pointer devices without reduced-motion preference
    if (
      typeof window === "undefined" ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const container = containerRef.current;
    const invertedLayer = invertedLayerRef.current;
    if (!container || !invertedLayer) return;

    const canvas = document.createElement("canvas");
    maskCanvasRef.current = canvas;

    // Pre-render soft circular stamp sprite once offscreen
    const stamp = document.createElement("canvas");
    stamp.width = 100;
    stamp.height = 100;
    const sctx = stamp.getContext("2d");
    if (sctx) {
      const g = sctx.createRadialGradient(50, 50, 0, 50, 50, 50);
      g.addColorStop(0, "rgba(255, 255, 255, 1)");
      g.addColorStop(0.45, "rgba(255, 255, 255, 0.9)");
      g.addColorStop(0.8, "rgba(255, 255, 255, 0.35)");
      g.addColorStop(1, "rgba(255, 255, 255, 0)");
      sctx.fillStyle = g;
      sctx.beginPath();
      sctx.arc(50, 50, 50, 0, Math.PI * 2);
      sctx.fill();
    }
    stampCanvasRef.current = stamp;

    syncSize();
    window.addEventListener("resize", syncSize);

    // Gate execution with IntersectionObserver: sleep completely when off-screen
    const observer = new IntersectionObserver(
      ([entry]) => {
        isIntersectingRef.current = entry.isIntersecting;
        if (!entry.isIntersecting && isRunningRef.current) {
          if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
          isRunningRef.current = false;
        }
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    const render = (now: number) => {
      if (!isIntersectingRef.current) {
        isRunningRef.current = false;
        return;
      }

      // Throttle mask canvas updates to ~30 fps
      if (now - lastRenderTimeRef.current < 30) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }
      lastRenderTimeRef.current = now;

      const ctx = canvas.getContext("2d");
      const { w, h } = sizeRef.current;

      if (!ctx || w === 0 || h === 0) {
        isRunningRef.current = false;
        return;
      }

      ctx.clearRect(0, 0, w, h);

      const points = pointsRef.current;
      let hasVisible = false;

      if (points.length > 0) {
        ctx.fillStyle = "#ffffff";
        ctx.strokeStyle = "#ffffff";

        /* ── PASS 1: Curved connected path for ribbon ── */
        if (points.length >= 3) {
          ctx.lineCap = "round";
          ctx.lineJoin = "round";

          for (let i = 1; i < points.length - 1; i++) {
            const p0 = points[i];
            const p1 = points[i + 1];
            if (!p0 || !p1 || p0.alpha <= 0.02 || p1.alpha <= 0.02) continue;

            const midX = (p0.x + p1.x) / 2;
            const midY = (p0.y + p1.y) / 2;
            const avgRadius = (p0.radius + p1.radius) / 2;
            const avgAlpha = (p0.alpha + p1.alpha) / 2;

            ctx.globalAlpha = avgAlpha * 0.9;
            ctx.lineWidth = avgRadius * 1.3;

            ctx.beginPath();
            const prev = points[i - 1];
            if (!prev) continue;
            const prevMidX = (prev.x + p0.x) / 2;
            const prevMidY = (prev.y + p0.y) / 2;
            ctx.moveTo(prevMidX, prevMidY);
            ctx.quadraticCurveTo(p0.x, p0.y, midX, midY);
            ctx.stroke();
          }
        }

        /* ── PASS 2: Pre-rendered soft stamps for organic edge ── */
        const stampImg = stampCanvasRef.current;
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          if (!p || p.alpha <= 0.02 || p.radius <= 1) continue;

          hasVisible = true;
          ctx.globalAlpha = p.alpha;

          if (stampImg) {
            const diam = p.radius * 2;
            ctx.drawImage(stampImg, p.x - p.radius, p.y - p.radius, diam, diam);
          } else {
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        /* ── PASS 3: Exponential decay ── */
        for (let i = 0; i < points.length; i++) {
          const p = points[i];
          if (!p) continue;
          p.radius *= 0.93;
          p.alpha *= 0.89;
        }

        pointsRef.current = points.filter((p) => p && p.alpha > 0.03 && p.radius > 1);
      }

      if (hasVisible) {
        // Blob / Object URL update: avoids expensive base64 encoding
        canvas.toBlob((blob) => {
          if (!blob) return;
          const url = URL.createObjectURL(blob);
          invertedLayer.style.webkitMaskImage = `url(${url})`;
          invertedLayer.style.maskImage = `url(${url})`;
          invertedLayer.style.opacity = "1";

          if (lastUrlRef.current) {
            URL.revokeObjectURL(lastUrlRef.current);
          }
          lastUrlRef.current = url;
        }, "image/png");

        animFrameRef.current = requestAnimationFrame(render);
      } else {
        invertedLayer.style.opacity = "0";
        invertedLayer.style.webkitMaskImage = "none";
        invertedLayer.style.maskImage = "none";
        if (lastUrlRef.current) {
          URL.revokeObjectURL(lastUrlRef.current);
          lastUrlRef.current = null;
        }
        isRunningRef.current = false;
      }
    };

    const startLoop = () => {
      if (!isRunningRef.current && isIntersectingRef.current) {
        isRunningRef.current = true;
        animFrameRef.current = requestAnimationFrame(render);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!isIntersectingRef.current) return;
      const rect = container.getBoundingClientRect();
      const x = (e.clientX - rect.left) * SCALE;
      const y = (e.clientY - rect.top) * SCALE;
      const now = performance.now();

      const baseRadius = Math.max(25, Math.min(40, window.innerHeight * 0.04)) * SCALE;
      const last = lastMouseRef.current;

      if (last) {
        const dx = x - last.x;
        const dy = y - last.y;
        const dist = Math.hypot(dx, dy);
        const step = Math.max(3, baseRadius * 0.25);
        const steps = Math.max(1, Math.ceil(dist / step));

        for (let i = 1; i <= steps; i++) {
          const t = i / steps;
          pointsRef.current.push({
            x: last.x + dx * t,
            y: last.y + dy * t,
            radius: baseRadius,
            alpha: 1,
            seed: Math.random() * 1000,
          });
        }
      } else {
        pointsRef.current.push({
          x,
          y,
          radius: baseRadius,
          alpha: 1,
          seed: Math.random() * 1000,
        });
      }

      lastMouseRef.current = { x, y, time: now };
      if (pointsRef.current.length > 300) {
        pointsRef.current = pointsRef.current.slice(-300);
      }

      startLoop();
    };

    const handlePointerLeave = () => {
      lastMouseRef.current = null;
    };

    container.addEventListener("pointermove", handlePointerMove, { passive: true });
    container.addEventListener("pointerleave", handlePointerLeave, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("resize", syncSize);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerleave", handlePointerLeave);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      if (lastUrlRef.current) URL.revokeObjectURL(lastUrlRef.current);
      isRunningRef.current = false;
    };
  }, [containerRef, invertedLayerRef, syncSize]);
}

/* ═══════════════════════════════════════════════════════════════
   MAGNETIC HEADLINE — GSAP quickTo (0 React re-renders)
   ═══════════════════════════════════════════════════════════════ */
function MagneticHeadline({ inverted = false }: { inverted?: boolean }) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wrapperRef.current;
    const target = targetRef.current;
    if (!el || !target) return;

    if (
      typeof window === "undefined" ||
      window.matchMedia("(pointer: coarse)").matches ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const qX = gsap.quickTo(target, "rotateX", { duration: 0.5, ease: "power2.out" });
    const qY = gsap.quickTo(target, "rotateY", { duration: 0.5, ease: "power2.out" });
    const qScale = gsap.quickTo(target, "scale", { duration: 0.5, ease: "power2.out" });

    let active = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        active = entry.isIntersecting;
        if (!active) {
          qX(0);
          qY(0);
          qScale(1);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);

    const onMove = (e: MouseEvent) => {
      if (!active) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const dx = (e.clientX - cx) / (rect.width / 2);
      const dy = (e.clientY - cy) / (rect.height / 2);

      const dist = Math.hypot(dx, dy);
      const influence = Math.max(0, 1 - dist * 0.6);

      const rotY = dx * influence * 6;
      const rotX = -dy * influence * 6;

      qX(rotX);
      qY(rotY);
      qScale(1 + Math.min(Math.abs(rotX) + Math.abs(rotY), 6) * 0.003);
    };

    const onLeave = () => {
      qX(0);
      qY(0);
      qScale(1);
    };

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseleave", onLeave);

    return () => {
      observer.disconnect();
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  return (
    <div
      ref={wrapperRef}
      style={{ perspective: "1200px", perspectiveOrigin: "center center" }}
    >
      <div
        ref={targetRef}
        style={{
          transformStyle: "preserve-3d",
          willChange: "transform",
        }}
      >
        <HeadlineContent inverted={inverted} />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   SHARED CONTENT — used in both layers
   ═══════════════════════════════════════════════════════════════ */
function HeadlineContent({ inverted = false }: { inverted?: boolean }) {
  return (
    <h2
      style={{
        fontFamily: '"Anton", sans-serif',
        lineHeight: 0.94,
        letterSpacing: "-0.015em",
        color: inverted ? "#FFFFFF" : "#0B0B0C",
      }}
      className="text-5xl sm:text-6xl md:text-7xl lg:text-[5.5rem] font-normal uppercase max-w-2xl lg:max-w-3xl"
    >
      SOFTWARE STUDIO FOR <br className="hidden sm:inline" />
      FOUNDERS WHO SHIP
    </h2>
  );
}

function AboutContent({
  inverted,
  magnetic,
}: {
  inverted: boolean;
  magnetic?: boolean;
}) {
  const textColor = inverted ? "#FFFFFF" : "#0B0B0C";
  const bodyColor = inverted ? "rgba(255,255,255,0.85)" : "#052E16";
  const badgeTextColor = inverted ? "#FFFFFF" : "#0B0B0C";
  const badgeBg = inverted
    ? "rgba(255, 255, 255, 0.08)"
    : "rgba(11, 11, 12, 0.06)";
  const badgeBorder = inverted
    ? "rgba(255, 255, 255, 0.15)"
    : "rgba(11, 11, 12, 0.12)";

  return (
    <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-14 lg:px-20 py-24 md:py-28 flex flex-col justify-center min-h-screen">
      <div className="max-w-3xl ml-0 md:ml-12 lg:ml-20">
        {/* Glassmorphic Badge / Overline */}
        <div
          style={{
            fontFamily: '"Inter", system-ui, sans-serif',
            color: badgeTextColor,
            background: badgeBg,
            border: `1px solid ${badgeBorder}`,
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            padding: "6px 14px",
            borderRadius: "9999px",
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "1.25rem",
            width: "fit-content",
          }}
        >
          <span
            style={{
              width: "6px",
              height: "6px",
              borderRadius: "50%",
              backgroundColor: inverted ? "#D2FF00" : "#0B0B0C",
              display: "inline-block",
            }}
          />
          <span
            style={{
              fontSize: "12px",
              fontWeight: 600,
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: badgeTextColor,
            }}
          >
            ABOUT ALTIMA
          </span>
        </div>

        {magnetic ? (
          <MagneticHeadline inverted={inverted} />
        ) : (
          <div style={{ color: textColor }}>
            <HeadlineContent inverted={inverted} />
          </div>
        )}

        <p
          style={{
            fontFamily: '"Inter", system-ui, sans-serif',
            color: bodyColor,
            fontWeight: 500,
          }}
          className="mt-6 md:mt-8 text-base sm:text-lg md:text-xl font-normal max-w-xl leading-relaxed"
        >
          We partner with ambitious early-stage founders to design, engineer, and
          ship bold digital products that define their categories.
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════
   MAIN ABOUT COMPONENT
   ═══════════════════════════════════════════════════════════════ */
export default function About() {
  const brushContainerRef = useRef<HTMLDivElement>(null);
  const invertedLayerRef = useRef<HTMLDivElement>(null);

  useBrushMask(brushContainerRef, invertedLayerRef);

  return (
    <section
      id="about"
      data-nav-theme="lime"
      className="relative min-h-screen w-full select-none overflow-hidden"
      style={{ backgroundColor: "#D2FF00", color: "#0B0B0C" }}
    >
      {/* ── Inline SVG gooey filter (reference) ── */}
      <svg
        aria-hidden="true"
        style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none" }}
      >
        <defs>
          <filter id="goo">
            <feGaussianBlur in="SourceGraphic" stdDeviation="15" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -7"
              result="goo"
            />
            <feComposite in="SourceGraphic" in2="goo" operator="atop" />
          </filter>
        </defs>
      </svg>

      {/* ═════════════════════════════════════════════════════
          DUAL-LAYER BRUSH REVEAL SYSTEM
          ═════════════════════════════════════════════════════ */}
      <div
        ref={brushContainerRef}
        className="relative min-h-screen w-full"
        style={{ zIndex: 5, cursor: "crosshair" }}
      >
        {/* ── BASE LAYER: Yellow + Black text (with magnetic headline) ── */}
        <div className="absolute inset-0" style={{ zIndex: 1 }}>
          <AboutContent inverted={false} magnetic={true} />
        </div>

        {/* ── INVERTED LAYER: Pure black + White text — masked ── */}
        <div
          ref={invertedLayerRef}
          className="absolute inset-0"
          style={{
            zIndex: 2,
            backgroundColor: "#000000",
            opacity: 0,
            WebkitMaskSize: "100% 100%",
            maskSize: "100% 100%",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
            pointerEvents: "none",
            willChange: "mask-image, -webkit-mask-image, opacity",
          }}
        >
          <AboutContent inverted={true} magnetic={false} />
        </div>
      </div>

      {/* ═════════════════════════════════════════════════════
          FLOATING 3D ASSETS — untouched
          ═════════════════════════════════════════════════════ */}

      {/* ── 1. Top-Left: ALTIMA CHIP ── */}
      <motion.div
        className="absolute pointer-events-none select-none"
        style={{
          top: "22%",
          left: "clamp(1rem, 3.5vw, 5rem)",
          width: "clamp(120px, 14vw, 210px)",
          zIndex: 15,
          filter:
            "drop-shadow(0 25px 35px rgba(0, 0, 0, 0.45)) drop-shadow(0 10px 15px rgba(0, 0, 0, 0.3))",
        }}
        initial={{ opacity: 0, scale: 0.85, x: -20 }}
        whileInView={{ opacity: 1, scale: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div
          animate={{ y: [-6, 6, -6], rotate: [-1, 1.5, -1] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        >
          <img
            src="/about-us-img/altima_chip.webp"
            alt="Altima Chip"
            width={210}
            height={210}
            loading="lazy"
            decoding="async"
            className="w-full h-auto object-contain"
          />
        </motion.div>
      </motion.div>

      {/* ── 2. Top-Right: GLASS MONITOR ── */}
      <motion.div
        className="absolute pointer-events-none select-none hidden sm:block"
        style={{
          top: "clamp(2rem, 5vh, 6rem)",
          right: "clamp(2rem, 8vw, 13rem)",
          width: "clamp(260px, 29vw, 440px)",
          zIndex: 15,
          filter:
            "drop-shadow(0 30px 45px rgba(0, 0, 0, 0.38)) drop-shadow(0 12px 20px rgba(0, 0, 0, 0.25))",
        }}
        initial={{ opacity: 0, scale: 0.9, y: -30 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.0, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div
          animate={{ y: [6, -6, 6], rotate: [0.5, -1, 0.5] }}
          transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        >
          <img
            src="/about-us-img/glass_monitor.webp"
            alt="Glass Monitor"
            width={440}
            height={440}
            loading="lazy"
            decoding="async"
            className="w-full h-auto object-contain"
          />
        </motion.div>
      </motion.div>

      {/* ── 3. Bottom-Right: GLASS TERMINAL ── */}
      <motion.div
        className="absolute pointer-events-none select-none hidden md:block"
        style={{
          bottom: "clamp(2rem, 7vh, 6rem)",
          right: "clamp(2rem, 6vw, 9rem)",
          width: "clamp(240px, 26vw, 400px)",
          zIndex: 15,
          filter:
            "drop-shadow(0 25px 35px rgba(0, 0, 0, 0.35)) drop-shadow(0 8px 16px rgba(0, 0, 0, 0.25))",
        }}
        initial={{ opacity: 0, scale: 0.9, y: 30 }}
        whileInView={{ opacity: 1, scale: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 1.0, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.div
          animate={{ y: [-5, 5, -5], rotate: [-0.5, 0.5, -0.5] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="relative"
        >
          <img
            src="/about-us-img/glass_terminal.webp"
            alt="Glass Terminal"
            width={400}
            height={400}
            loading="lazy"
            decoding="async"
            className="w-full h-auto object-contain"
          />
          <div
            className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-4/5 h-3 bg-black/25 blur-md rounded-full pointer-events-none"
            aria-hidden="true"
          />
        </motion.div>
      </motion.div>
    </section>
  );
}