import { useRef, useEffect } from "react";
import { gsap } from "gsap";

/* ═══════════════════════════════════════════════════════════════
   WORK — "FEATURED WORK"          (v2: no ScrollTrigger, no pin)

   Why v2: the first version pinned with ScrollTrigger. Process changes
   its own height after fonts load, so Work's pin start was measured too
   early and the page jumped from "TO LAUNCH" straight into Work. This
   version works like Process: plain CSS `position: sticky`, and every
   frame it reads where its own wrapper is on screen (one gsap ticker,
   asleep when far away). Nothing is measured once, so nothing can drift.

   Flow, top to bottom
     1. Process ends. Its pane scrolls away and Work's black screen
        arrives from below at the same speed. Same black (#0B0B0C), so
        there is no seam. "FEATURED WORK" rises out of masks as the
        screen arrives (driven by scroll, forward and reverse).
     2. The screen sticks. Hero cream rises as a liquid edge with a lime
        rim. A copy of the headline clipped by the same edge is ink on
        cream, so words flip colour exactly where the edge crosses them.
     3. When cream owns the screen, it unsticks and the first project
        card is right behind it. Three client projects stack over each
        other; media frames are empty slots (see `media` below).

   Notes
     • Needs only gsap (no ScrollTrigger).
     • CREAM is sampled from the hero (#EAE6DC): swap in your exact token.
     • data-nav-theme: "dark" on the tide, "light" on the cards.
   ═══════════════════════════════════════════════════════════════ */

const CREAM = "#EAE6DC";
const INK = "#0B0B0C";
const LIME = "#D2FF00";

type Media = { type: "image" | "video"; src: string; poster?: string; alt?: string };

type Project = {
  n: string;
  title: string;
  kind: string;
  desc: string;
  tags: string[];
  href: string;
  media?: Media; // ← add your image or video here later
};

const PROJECTS: Project[] = [
  {
    n: "01",
    title: "Amarkor School ERP",
    kind: "Client project · Education",
    desc: "One system to run a school day to day: the school's records and operations in a single login.",
    tags: ["ERP", "Web app", "Education"],
    href: "https://school-sync-fj5p.vercel.app/login",
    // media: { type: "image", src: "/work/amarkor.webp", alt: "Amarkor School ERP dashboard" },
  },
  {
    n: "02",
    title: "eGreen Technology",
    kind: "Client project · Retail",
    desc: "The website for an electronics shop: products and the shop itself, online.",
    tags: ["Website", "Electronics", "Retail"],
    href: "https://www.egreentechnology.co.in/",
    // media: { type: "video", src: "/work/egreen.mp4", poster: "/work/egreen.webp" },
  },
  {
    n: "03",
    title: "CollegeSync",
    kind: "Client project · Education",
    desc: "Timetable software for Datta Meghe College of Engineering. It generates the college's schedules.",
    tags: ["Scheduling", "Web app", "Education"],
    href: "https://collage-sync.vercel.app/login",
    // media: { type: "image", src: "/work/collegesync.webp", alt: "CollegeSync timetable generator" },
  },
];

const HEAD = ["FEATURED", "WORK"];

function Headline({ light = false }: { light?: boolean }) {
  return (
    <div className={light ? "wk-hl wk-hl-ink" : "wk-hl wk-hl-lime"} aria-hidden={light ? "true" : undefined}>
      {HEAD.map((w) => (
        <div key={w} className="wk-hl-mask">
          <span className="wk-hl-in">{w}</span>
        </div>
      ))}
    </div>
  );
}

function MediaFrame({ media, label }: { media?: Media; label: string }) {
  if (!media) {
    return (
      <div className="wk-empty">
        <i className="wk-c wk-c1" />
        <i className="wk-c wk-c2" />
        <i className="wk-c wk-c3" />
        <i className="wk-c wk-c4" />
        <span>Image or video: {label}</span>
      </div>
    );
  }
  return media.type === "video" ? (
    <video className="wk-media-el" src={media.src} poster={media.poster} muted loop playsInline autoPlay preload="metadata" />
  ) : (
    <img className="wk-media-el" src={media.src} alt={media.alt || ""} loading="lazy" decoding="async" />
  );
}

export default function Work() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    const wrap = root.querySelector<HTMLElement>(".wk-tidewrap")!;
    const tide = root.querySelector<HTMLElement>(".wk-tide")!;
    const lime = root.querySelector<HTMLElement>(".wk-lime")!;
    const light = root.querySelector<HTMLElement>(".wk-light")!;
    const heads = Array.from(root.querySelectorAll<HTMLElement>(".wk-hl-in"));
    const metas = Array.from(root.querySelectorAll<HTMLElement>(".wk-meta"));
    const cards = Array.from(root.querySelectorAll<HTMLElement>(".wk-proj"));

    const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
    const easeOut3 = (t: number) => 1 - (1 - t) ** 3;
    const easeInOut3 = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

    /* liquid edge → clip-path for the lime rim and the cream layer */
    const N = 56;
    const draw = (p: number) => {
      const W = tide.clientWidth;
      const H = tide.clientHeight;
      const e = clamp01(p);
      const ease = easeInOut3(e);
      const base = H * 1.14 - (H * 1.14 + H * 0.32) * ease;
      const amp = H * 0.13 * Math.pow(Math.sin(Math.PI * e), 1.1);
      const ph = e * 6.5;
      const edge = (off: number) => {
        let d = `M0 ${H + 60}`;
        for (let i = 0; i <= N; i++) {
          const u = i / N;
          const y =
            base -
            off +
            amp * (Math.sin(u * Math.PI * 2.2 + ph) + 0.55 * Math.sin(u * Math.PI * 5.3 - ph * 1.4) + 0.22 * Math.sin(u * Math.PI * 11 + ph * 2.1));
          d += ` L${(u * W).toFixed(1)} ${y.toFixed(1)}`;
        }
        return `path('${d} L${W} ${H + 60} Z')`;
      };
      lime.style.clipPath = edge(-16);
      light.style.clipPath = edge(0);
    };

    if (reduced) {
      draw(1);
      root.classList.add("wk-static");
      return;
    }

    /* start states */
    draw(0);
    heads.forEach((h) => (h.style.transform = "translate3d(0,115%,0)"));
    metas.forEach((m) => (m.style.opacity = "0"));
    cards.forEach((c) => {
      gsap.set(c.querySelector(".wk-frame"), { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(c.querySelector(".wk-frame-in"), { scale: 1.25 });
      gsap.set(c.querySelectorAll(".wk-rise"), { yPercent: 110 });
    });
    const played = cards.map(() => false);
    const play = (c: HTMLElement) => {
      gsap.to(c.querySelector(".wk-frame"), { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "expo.out" });
      gsap.to(c.querySelector(".wk-frame-in"), { scale: 1, duration: 1.6, ease: "expo.out" });
      gsap.to(c.querySelectorAll(".wk-rise"), { yPercent: 0, duration: 1.1, ease: "expo.out", stagger: 0.07 });
    };

    /* ── the ONE ticker: reads live positions, so it can never be out of date ── */
    let a = 0; // arrival 0→1: the black screen slides in
    let p = 0; // tide 0→1: cream rises while stuck
    let la = -1;
    let lp = -1;
    let running = false;

    const targets = () => {
      const vh = window.innerHeight;
      const r = wrap.getBoundingClientRect();
      return { a: clamp01((vh - r.top) / vh), p: clamp01(-r.top / Math.max(1, r.height - vh)) };
    };

    const tick = (_t: number, ms: number) => {
      const dt = Math.min(ms, 64) / 1000;
      const k = 1 - Math.exp(-dt * 10);
      const vh = window.innerHeight;
      const T = targets();
      a = Math.abs(T.a - a) < 0.0005 ? T.a : a + (T.a - a) * k;
      p = Math.abs(T.p - p) < 0.0005 ? T.p : p + (T.p - p) * k;

      if (a !== la) {
        la = a;
        heads.forEach((h, i) => {
          const line = i % 2;
          const e = easeOut3(clamp01((a - 0.25 - line * 0.1) / 0.6));
          h.style.transform = `translate3d(0,${(115 * (1 - e)).toFixed(2)}%,0)`;
        });
        const mo = clamp01((a - 0.7) / 0.3).toFixed(3);
        metas.forEach((m) => (m.style.opacity = mo));
      }
      if (p !== lp) {
        lp = p;
        draw(p);
      }

      cards.forEach((c, i) => {
        const top = c.getBoundingClientRect().top;
        if (!played[i] && top < vh * 0.62) {
          played[i] = true;
          play(c);
        }
        const next = cards[i + 1];
        if (next) {
          const t = clamp01((vh - next.getBoundingClientRect().top) / vh);
          c.style.transform = `translate3d(0,${(-2 * t).toFixed(2)}%,0) scale(${(1 - 0.07 * t).toFixed(4)})`;
          const dim = c.querySelector<HTMLElement>(".wk-dim");
          if (dim) dim.style.opacity = (0.22 * t).toFixed(3);
        }
      });
    };

    const activate = (on: boolean) => {
      if (on === running) return;
      running = on;
      if (on) {
        const T = targets();
        a = T.a;
        p = T.p;
        la = lp = -1;
        gsap.ticker.add(tick);
        tick(0, 16);
      } else {
        gsap.ticker.remove(tick);
      }
    };
    const io = new IntersectionObserver(([e]) => activate(!!e && e.isIntersecting), { rootMargin: "60% 0px 60% 0px" });
    io.observe(root);

    /* cursor label on media (fine pointers only) */
    const cleanups: Array<() => void> = [];
    if (fine) {
      root.querySelectorAll<HTMLElement>(".wk-frame").forEach((frame) => {
        const tag = frame.querySelector<HTMLElement>(".wk-tag")!;
        const x = gsap.quickTo(tag, "x", { duration: 0.45, ease: "power3" });
        const y = gsap.quickTo(tag, "y", { duration: 0.45, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          const r = frame.getBoundingClientRect();
          x(e.clientX - r.left);
          y(e.clientY - r.top);
        };
        const onEnter = (e: PointerEvent) => {
          const r = frame.getBoundingClientRect();
          gsap.set(tag, { x: e.clientX - r.left, y: e.clientY - r.top });
          gsap.to(tag, { scale: 1, opacity: 1, duration: 0.4, ease: "expo.out" });
        };
        const onLeave = () => gsap.to(tag, { scale: 0.6, opacity: 0, duration: 0.3, ease: "power2.out" });
        frame.addEventListener("pointermove", onMove, { passive: true });
        frame.addEventListener("pointerenter", onEnter);
        frame.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          frame.removeEventListener("pointermove", onMove);
          frame.removeEventListener("pointerenter", onEnter);
          frame.removeEventListener("pointerleave", onLeave);
        });
      });
    }

    const onResize = () => {
      la = lp = -1;
    };
    window.addEventListener("resize", onResize);

    return () => {
      window.removeEventListener("resize", onResize);
      cleanups.forEach((f) => f());
      io.disconnect();
      gsap.ticker.remove(tick);
      cards.forEach((c) => {
        gsap.killTweensOf([c.querySelector(".wk-frame"), c.querySelector(".wk-frame-in"), ...Array.from(c.querySelectorAll(".wk-rise"))]);
      });
    };
  }, []);

  const css = `
    .wk-root{--cream:${CREAM};--ink:${INK};--lime:${LIME};--pad:clamp(1.1rem,3vw,3rem);position:relative;width:100%}

    /* ── part 1: the tide ── */
    .wk-tidewrap{position:relative;height:250vh;background:var(--ink)}
    .wk-tide{position:sticky;top:0;height:100vh;width:100%;overflow:hidden;background:var(--ink)}
    .wk-layer{position:absolute;inset:0}
    .wk-lime{background:var(--lime)}
    .wk-light{background:var(--cream);color:var(--ink)}
    .wk-hl{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;
      padding:0 var(--pad);font-family:"Anton",sans-serif;text-transform:uppercase;line-height:.86;letter-spacing:-.015em;
      font-size:min(25vw,43vh)}
    .wk-hl-lime{color:var(--lime)}
    .wk-hl-ink{color:var(--ink)}
    .wk-hl-mask{overflow:hidden;padding:.06em 0;margin:-.06em 0}
    .wk-hl-in{display:block;white-space:nowrap;will-change:transform}
    .wk-meta-row{position:absolute;left:var(--pad);right:var(--pad);bottom:clamp(1.2rem,4vh,2.4rem);display:flex;justify-content:space-between;
      font:600 .72rem/1 "Inter",system-ui,sans-serif;letter-spacing:.04em}
    .wk-light .wk-meta-row{color:var(--ink)}
    .wk-dark{background:var(--ink)}
    .wk-dark .wk-meta-row{color:var(--lime)}

    /* ── part 2: the projects ── */
    .wk-list{position:relative;background:var(--cream);color:var(--ink)}
    .wk-proj{will-change:transform;position:sticky;top:0;height:100vh;min-height:34rem;box-sizing:border-box;background:var(--cream);transform-origin:50% 0;
      border-top:1.5px solid var(--ink);padding:clamp(4.8rem,10vh,6rem) var(--pad) clamp(1.1rem,3vh,2rem);
      display:grid;grid-template-columns:5fr 7fr;gap:clamp(1.5rem,4vw,4.5rem);align-items:stretch}
    .wk-proj.is-rev{grid-template-columns:7fr 5fr}
    .wk-proj.is-rev .wk-frame{order:-1}
    .wk-gap{height:70vh;pointer-events:none}
    .wk-dim{position:absolute;inset:0;background:var(--ink);opacity:0;pointer-events:none;z-index:5}

    .wk-copy{display:flex;flex-direction:column;justify-content:space-between;min-height:0}
    .wk-mask{overflow:hidden}
    .wk-top{display:flex;justify-content:space-between;font:600 .72rem/1 "Inter",system-ui,sans-serif;letter-spacing:.04em}
    .wk-top span:last-child{opacity:.6}
    .wk-title{margin:0;font:400 clamp(2.4rem,5.4vw,6rem)/.9 "Anton",sans-serif;text-transform:uppercase;letter-spacing:-.012em}
    .wk-desc{margin:clamp(.8rem,2vh,1.3rem) 0 0;max-width:34ch;font:500 clamp(.95rem,1.2vw,1.15rem)/1.5 "Inter",system-ui,sans-serif}
    .wk-bottom{display:flex;flex-direction:column;gap:clamp(.9rem,2vh,1.3rem);align-items:flex-start}
    .wk-tags{display:flex;flex-wrap:wrap;gap:.4rem;margin:0;padding:0;list-style:none}
    .wk-tags li{font:600 .7rem/1 "Inter",system-ui,sans-serif;padding:.4rem .7rem;border:1px solid var(--ink);border-radius:999px}

    .wk-link{appearance:none;text-decoration:none;cursor:pointer;position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:.9rem;
      padding:.35rem .35rem .35rem 1.5rem;border-radius:999px;background:var(--ink);color:var(--lime);font:600 .95rem/1 "Inter",system-ui,sans-serif}
    .wk-link:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
    .wk-link-label{display:block;height:1.1em;overflow:hidden}
    .wk-link-label span{display:block;height:1.1em;line-height:1.1;transition:transform .55s cubic-bezier(.16,1,.3,1)}
    .wk-link:hover .wk-link-label span,.wk-link:focus-visible .wk-link-label span{transform:translateY(-100%)}
    .wk-link-ic{width:2.6rem;height:2.6rem;border-radius:50%;background:var(--lime);color:var(--ink);display:grid;place-items:center;overflow:hidden;flex:none}
    .wk-link-ic svg{grid-area:1/1;width:1rem;height:1rem;transition:transform .55s cubic-bezier(.16,1,.3,1)}
    .wk-link-ic svg + svg{transform:translate(-220%,220%)}
    .wk-link:hover .wk-link-ic svg:first-child,.wk-link:focus-visible .wk-link-ic svg:first-child{transform:translate(220%,-220%)}
    .wk-link:hover .wk-link-ic svg + svg,.wk-link:focus-visible .wk-link-ic svg + svg{transform:translate(0,0)}

    /* media frame: empty slot until you add media */
    .wk-frame{position:relative;display:block;min-height:0;overflow:hidden;border-radius:6px;background:#DAD5C8;color:inherit;
      cursor:none;text-decoration:none}
    .wk-frame-in{position:absolute;inset:0}
    .wk-media-el{width:100%;height:100%;object-fit:cover;display:block}
    .wk-empty{position:absolute;inset:0;display:grid;place-items:center;font:600 .78rem/1 "Inter",system-ui,sans-serif;letter-spacing:.02em;opacity:.8}
    .wk-c{position:absolute;width:14px;height:14px;border:0 solid var(--ink)}
    .wk-c1{left:14px;top:14px;border-top-width:1.5px;border-left-width:1.5px}
    .wk-c2{right:14px;top:14px;border-top-width:1.5px;border-right-width:1.5px}
    .wk-c3{left:14px;bottom:14px;border-bottom-width:1.5px;border-left-width:1.5px}
    .wk-c4{right:14px;bottom:14px;border-bottom-width:1.5px;border-right-width:1.5px}
    .wk-tag{position:absolute;left:0;top:0;z-index:2;pointer-events:none;opacity:0;transform:scale(.6);margin:-2.6rem 0 0 -2.6rem;
      width:5.2rem;height:5.2rem;border-radius:50%;background:var(--lime);color:var(--ink);display:grid;place-items:center;
      font:700 .78rem/1 "Inter",system-ui,sans-serif}

    @media (hover:none),(pointer:coarse){.wk-frame{cursor:pointer}.wk-tag{display:none}}

    @media (max-width:820px){
      .wk-hl{font-size:min(30vw,26vh)}
      .wk-proj,.wk-proj.is-rev{height:auto;min-height:100vh;grid-template-columns:1fr;grid-template-rows:auto 1fr;gap:1.2rem}
      .wk-proj .wk-frame,.wk-proj.is-rev .wk-frame{order:0;min-height:42vh}
      .wk-copy{order:-1;gap:1.2rem}
    }
    .wk-static .wk-tidewrap{height:100vh}
    .wk-static .wk-tide{position:relative}
    .wk-static .wk-proj{position:relative}
    .wk-static .wk-gap{display:none}
    @media (max-width:820px){.wk-gap{height:40vh}}
    @media (prefers-reduced-motion:reduce){.wk-link-label span,.wk-link-ic svg{transition:none}}
  `;

  return (
    <section ref={rootRef} id="work" className="wk-root">
      <style>{css}</style>

      {/* part 1 · the tide */}
      <div className="wk-tidewrap" data-nav-theme="dark">
       <div className="wk-tide">
        <div className="wk-layer wk-dark">
          <Headline />
          <div className="wk-meta-row">
            <span className="wk-meta">Selected client projects</span>
            <span className="wk-meta">(03)</span>
          </div>
        </div>
        <div className="wk-layer wk-lime" />
        <div className="wk-layer wk-light">
          <Headline light />
          <div className="wk-meta-row" aria-hidden="true">
            <span>Selected client projects</span>
            <span>(03)</span>
          </div>
        </div>
       </div>
      </div>

      {/* part 2 · the projects */}
      <div className="wk-list" data-nav-theme="light">
        {PROJECTS.flatMap((p, i) => [
          <article key={p.n} className={`wk-proj${i % 2 ? " is-rev" : ""}`}>
            <div className="wk-dim" aria-hidden="true" />

            <div className="wk-copy">
              <div className="wk-top">
                <span>
                  {p.n} / {String(PROJECTS.length).padStart(2, "0")}
                </span>
                <span>{p.kind}</span>
              </div>

              <div>
                <div className="wk-mask">
                  <h3 className="wk-title wk-rise">{p.title}</h3>
                </div>
                <div className="wk-mask">
                  <p className="wk-desc wk-rise">{p.desc}</p>
                </div>
              </div>

              <div className="wk-bottom">
                <ul className="wk-tags">
                  {p.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <a className="wk-link" href={p.href} target="_blank" rel="noopener noreferrer">
                  <span className="wk-link-label">
                    <span>Visit live site</span>
                    <span aria-hidden="true">Visit live site</span>
                  </span>
                  <span className="wk-link-ic" aria-hidden="true">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12L12 4M5.5 4H12v6.5" /></svg>
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 12L12 4M5.5 4H12v6.5" /></svg>
                  </span>
                </a>
              </div>
            </div>

            <a className="wk-frame" href={p.href} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.title}`} tabIndex={-1}>
              <div className="wk-frame-in">
                <MediaFrame media={p.media} label={p.title} />
              </div>
              <span className="wk-tag" aria-hidden="true">Visit</span>
            </a>
          </article>,
          <div key={p.n + "-gap"} className="wk-gap" aria-hidden="true" />,
        ])}
      </div>
    </section>
  );
}