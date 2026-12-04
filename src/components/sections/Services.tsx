import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Marquee from "@/components/ui/Marquee";
import { SCROLL_CONFIG } from "@/config/scroll";

gsap.registerPlugin(ScrollTrigger);

// ═══════════════════════════════════════════════════════════════
// SERVICE DATA
// ═══════════════════════════════════════════════════════════════

const SERVICES = [
  {
    id: "01",
    title: "Mobile Development",
    tagline: "NATIVE / SMOOTH / OFFLINE-READY",
    image: "/services-img/mobile-dev.webp",
  },
  {
    id: "02",
    title: "Website Development",
    tagline: "FAST / RESPONSIVE / BUILT TO LAST",
    image: "/services-img/website-dev.webp",
  },
  {
    id: "03",
    title: "AI Solutions",
    tagline: "SMART / AUTOMATED / ACCURATE",
    image: "/services-img/AI.webp",
  },
  {
    id: "04",
    title: "UI/UX Design",
    tagline: "CLEAR / INTUITIVE / HUMAN",
    image: "/services-img/UIUX.webp",
  },
  {
    id: "05",
    title: "Custom Software",
    tagline: "BESPOKE / SCALABLE / ENGINEERED",
    image: "/services-img/custom-soft.webp",
  },
  {
    id: "06",
    title: "Website Maintenance",
    tagline: "RELIABLE / MONITORED / UPDATED",
    image: "/services-img/web-maintenance.webp",
  },
] as const;

type ServiceItem = (typeof SERVICES)[number];

// ═══════════════════════════════════════════════════════════════
// CARD — pure CSS hover (0 React re-renders)
// ═══════════════════════════════════════════════════════════════

interface ServiceCardProps {
  service: ServiceItem;
  theme?: "lime" | "black";
  style?: React.CSSProperties;
  isInView?: boolean;
}

function ServiceCard({
  service,
  theme = "lime",
  style = {},
  isInView = true,
}: ServiceCardProps) {
  const isBlack = theme === "black";
  const primaryColor = isBlack ? "#D2FF00" : "#111112";
  const mutedColor = isBlack ? "rgba(210,255,0,0.8)" : "rgba(17,17,17,0.75)";

  return (
    <article
      className={`service-card ${isBlack ? "service-card-black" : "service-card-lime"}`}
      style={{
        position: "relative",
        padding: "clamp(1.25rem, 2vw, 2rem) clamp(1.25rem, 1.8vw, 2rem)",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        overflow: "hidden",
        boxSizing: "border-box",
        minHeight: 0,
        height: "100%",
        cursor: "pointer",
        ...style,
      }}
    >
      {/* TOP: index + plus */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "clamp(0.5rem, 0.9vw, 1rem)",
          flexShrink: 0,
        }}
      >
        <span
          style={{
            fontFamily: '"Inter", sans-serif',
            fontSize: "13px",
            fontWeight: 600,
            letterSpacing: "0.08em",
            color: primaryColor,
          }}
        >
          [{service.id}]
        </span>
        <span
          className="service-plus-icon"
          style={{
            fontFamily: '"Anton", sans-serif',
            fontSize: "20px",
            lineHeight: 1,
            color: primaryColor,
            transition: "transform 0.4s cubic-bezier(0.22,1,0.36,1)",
            display: "inline-block",
          }}
        >
          +
        </span>
      </div>

      {/* MIDDLE: title + image */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "clamp(0.75rem, 1.2vw, 1.25rem)",
          flex: 1,
          minHeight: 0,
        }}
      >
        <h3
          style={{
            fontFamily: '"Anton", sans-serif',
            fontSize: "clamp(26px, 2.6vw, 42px)",
            lineHeight: 0.92,
            letterSpacing: "-0.02em",
            textTransform: "uppercase",
            margin: 0,
            padding: 0,
            color: primaryColor,
            maxWidth: "50%",
            wordBreak: "normal",
            overflowWrap: "normal",
            hyphens: "none",
            flex: "0 0 50%",
          }}
        >
          {service.title}
        </h3>

        <div
          style={{
            flex: "1 1 50%",
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            minHeight: 0,
          }}
        >
          <img
            src={service.image}
            alt={service.title}
            width={320}
            height={320}
            loading="lazy"
            decoding="async"
            style={{
              width: "100%",
              maxWidth: "clamp(180px, 18vw, 320px)",
              height: "auto",
              objectFit: "contain",
              animation: isInView ? "float 5s ease-in-out infinite" : "none",
            }}
          />
        </div>
      </div>

      {/* BOTTOM: tagline + CTA */}
      <div
        style={{
          marginTop: "clamp(0.5rem, 0.9vw, 1rem)",
          flexShrink: 0,
        }}
      >
        <p
          style={{
            fontFamily: '"Inter", sans-serif',
            fontSize: "clamp(11px, 0.85vw, 12px)",
            fontWeight: 500,
            letterSpacing: "0.14em",
            textTransform: "uppercase",
            color: mutedColor,
            marginBottom: "clamp(0.5rem, 0.8vw, 0.75rem)",
            lineHeight: 1.4,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {service.tagline}
        </p>

        <a
          href="/contact"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "10px",
            fontFamily: '"Anton", sans-serif',
            fontSize: "11px",
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            textDecoration: "none",
            color: primaryColor,
            cursor: "pointer",
          }}
        >
          <span>EXPLORE SERVICE</span>
          <span
            className="service-cta-line"
            style={{
              display: "inline-block",
              width: "28px",
              height: "1px",
              background: primaryColor,
              transition: "width 0.4s cubic-bezier(0.22,1,0.36,1)",
            }}
          />
          <span
            className="service-cta-arrow"
            style={{
              display: "inline-block",
              transition: "transform 0.4s cubic-bezier(0.22,1,0.36,1)",
            }}
          >
            →
          </span>
        </a>
      </div>
    </article>
  );
}

function CardWrapper({
  children,
  style = {},
}: {
  children: React.ReactNode;
  style?: React.CSSProperties;
}) {
  return (
    <div
      style={{
        padding: "6px",
        minHeight: 0,
        display: "flex",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════
// MAIN SECTION — GSAP SCROLLTRIGGER ENGINE
// ═══════════════════════════════════════════════════════════════

export default function Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const cardsInnerRef = useRef<HTMLDivElement>(null);
  const marqueeOverlayRef = useRef<HTMLDivElement>(null);

  const [isMobile, setIsMobile] = useState(false);
  const [isInView, setIsInView] = useState(true);

  useEffect(() => {
    const check = () =>
      setIsMobile(window.matchMedia("(max-width: 767px)").matches);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    const drawer = drawerRef.current;
    const cardsInner = cardsInnerRef.current;
    const marqueeOverlay = marqueeOverlayRef.current;

    if (!el || isMobile || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "bottom bottom",
          scrub: SCROLL_CONFIG.services.scrub,
          fastScrollEnd: true,
          onToggle: (self) => setIsInView(self.isActive),
        },
      });

      // Drawer lifts from 92% to 0% between progress 0.10 and 0.70
      if (drawer) {
        tl.fromTo(
          drawer,
          { yPercent: 92 },
          { yPercent: 0, duration: 0.6, ease: "none" },
          0.1
        );
      }

      // Cards inner fade + translate between 0.25 and 0.60
      if (cardsInner) {
        tl.fromTo(
          cardsInner,
          { opacity: 0.3, y: 16 },
          { opacity: 1, y: 0, duration: 0.35, ease: "none" },
          0.25
        );
      }

      // Marquee clip-path reveals between 0.40 and 0.80
      if (marqueeOverlay) {
        tl.fromTo(
          marqueeOverlay,
          { clipPath: "inset(0% 33.333% 100% 33.333%)" },
          { clipPath: "inset(0% 33.333% 0% 33.333%)", duration: 0.4, ease: "none" },
          0.4
        );
      }
    }, el);

    return () => ctx.revert();
  }, [isMobile]);

  return (
    <section
      id="services"
      ref={sectionRef}
      data-nav-theme="lime"
      style={{
        position: "relative",
        background: "#D2FF00",
        width: "100%",
        height: isMobile ? "auto" : `${SCROLL_CONFIG.services.vh}vh`,
      }}
    >
      <style>{`
        .service-card {
          transition: border-color 0.4s cubic-bezier(0.22,1,0.36,1), box-shadow 0.4s cubic-bezier(0.22,1,0.36,1);
        }
        .service-card-black {
          background-color: #0A0A0C;
          border: 1px solid rgba(210,255,0,0.18);
        }
        .service-card-black:hover {
          border-color: rgba(210,255,0,0.75);
          box-shadow: inset 0 0 0 1px rgba(210,255,0,0.75);
        }
        .service-card-lime {
          background-color: #D2FF00;
          border: 1px solid rgba(17,17,17,0.14);
        }
        .service-card-lime:hover {
          border-color: rgba(17,17,17,0.6);
          box-shadow: inset 0 0 0 1px rgba(17,17,17,0.6);
        }
        .service-card:hover .service-plus-icon {
          transform: rotate(90deg);
        }
        .service-card:hover .service-cta-line {
          width: 38px !important;
        }
        .service-card:hover .service-cta-arrow {
          transform: translateX(4px);
        }
      `}</style>

      <div
        style={{
          position: isMobile ? "relative" : "sticky",
          top: 0,
          height: isMobile ? "auto" : "100vh",
          width: "100%",
          paddingTop: "64px",
          paddingLeft: "12px",
          paddingRight: "12px",
          paddingBottom: "12px",
          background: "#D2FF00",
          display: "flex",
          flexDirection: "column",
          boxSizing: "border-box",
          overflow: "visible",
          zIndex: 20,
        }}
      >
        {/* ── MARQUEE ── */}
        <div
          style={{
            position: "relative",
            height: "52px",
            flexShrink: 0,
            background: "#D2FF00",
            overflow: "hidden",
            zIndex: 30,
          }}
        >
          <Marquee color="#6B7FBF" isPaused={!isInView} />

          <div
            ref={marqueeOverlayRef}
            style={{
              position: "absolute",
              inset: 0,
              background: "#0A0A0C",
              willChange: "clip-path",
              zIndex: 25,
              pointerEvents: "none",
              clipPath: isMobile
                ? "inset(0% 33.333% 0% 33.333%)"
                : "inset(0% 33.333% 100% 33.333%)",
            }}
          >
            <Marquee color="#D2FF00" isPaused={!isInView} />
          </div>
        </div>

        {/* ── GRID ── */}
        {isMobile ? (
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              marginTop: "6px",
            }}
          >
            {SERVICES.map((service) => (
              <CardWrapper key={service.id} style={{ minHeight: "45vh" }}>
                <ServiceCard
                  service={service}
                  theme={
                    service.id === "02" || service.id === "05" ? "black" : "lime"
                  }
                  style={{ flex: 1 }}
                  isInView={isInView}
                />
              </CardWrapper>
            ))}
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: 0,
              flex: 1,
              minHeight: 0,
              marginTop: "6px",
              position: "relative",
              zIndex: 1,
              overflow: "hidden",
            }}
          >
            {/* Column 1 — [01] Mobile Dev, [04] UI/UX Design */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
              }}
            >
              <CardWrapper style={{ flex: 1, minHeight: 0 }}>
                <ServiceCard
                  service={SERVICES[0]}
                  theme="lime"
                  style={{ flex: 1 }}
                  isInView={isInView}
                />
              </CardWrapper>
              <CardWrapper style={{ flex: 1, minHeight: 0 }}>
                <ServiceCard
                  service={SERVICES[3]}
                  theme="lime"
                  style={{ flex: 1 }}
                  isInView={isInView}
                />
              </CardWrapper>
            </div>

            {/* Column 2 — [02] Website Dev, [05] Custom Software (Animated Drawer) */}
            <div
              style={{
                position: "relative",
                minHeight: 0,
              }}
            >
              <div
                ref={drawerRef}
                style={{
                  position: "absolute",
                  top: "-30px",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: "#0A0A0C",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                  zIndex: 10,
                  willChange: "transform",
                  transform: "translateY(92%)",
                }}
              >
                <div
                  ref={cardsInnerRef}
                  style={{
                    flex: 1,
                    display: "flex",
                    flexDirection: "column",
                    minHeight: 0,
                    paddingTop: "30px",
                    opacity: 0.3,
                    transform: "translateY(16px)",
                  }}
                >
                  <CardWrapper style={{ flex: 1, minHeight: 0 }}>
                    <ServiceCard
                      service={SERVICES[1]}
                      theme="black"
                      style={{ flex: 1 }}
                      isInView={isInView}
                    />
                  </CardWrapper>
                  <CardWrapper style={{ flex: 1, minHeight: 0 }}>
                    <ServiceCard
                      service={SERVICES[4]}
                      theme="black"
                      style={{ flex: 1 }}
                      isInView={isInView}
                    />
                  </CardWrapper>
                </div>
              </div>
            </div>

            {/* Column 3 — [03] AI Solutions, [06] Website Maintenance */}
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                minHeight: 0,
              }}
            >
              <CardWrapper style={{ flex: 1, minHeight: 0 }}>
                <ServiceCard
                  service={SERVICES[2]}
                  theme="lime"
                  style={{ flex: 1 }}
                  isInView={isInView}
                />
              </CardWrapper>
              <CardWrapper style={{ flex: 1, minHeight: 0 }}>
                <ServiceCard
                  service={SERVICES[5]}
                  theme="lime"
                  style={{ flex: 1 }}
                  isInView={isInView}
                />
              </CardWrapper>
            </div>
          </div>
        )}

        {/* ── FOOTER ── */}
        <div
          style={{
            height: "44px",
            flexShrink: 0,
            marginTop: "12px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "0 8px",
            position: "relative",
            zIndex: 40,
          }}
        >
          <div
            style={{
              fontFamily: '"Anton", sans-serif',
              fontSize: "11px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#111112",
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <span>+</span>
            <span>BUILD / LAUNCH / GROW</span>
            <span
              style={{
                display: "inline-block",
                width: "28px",
                height: "1px",
                background: "#111112",
              }}
            />
          </div>

          <div
            style={{
              fontFamily: '"Anton", sans-serif',
              fontSize: "11px",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#111112",
              display: "inline-flex",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <span>ALTIMA / 2025</span>
            <span>+</span>
          </div>
        </div>

        {/* ── STICKY SECTION CURVE TRANSITION (LIME ARC ROLLING UP OVER PROCESS) ── */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            bottom: "-1px",
            left: 0,
            right: 0,
            height: "120px",
            transform: "translateY(100%)",
            pointerEvents: "none",
            zIndex: 40,
            overflow: "hidden",
          }}
        >
          <svg
            viewBox="0 0 1440 120"
            preserveAspectRatio="none"
            style={{ width: "100%", height: "100%", display: "block" }}
          >
            <path
              d="M0,0 L1440,0 L1440,20 Q720,120 0,20 Z"
              fill="#D2FF00"
            />
          </svg>
        </div>
      </div>
    </section>
  );
}
