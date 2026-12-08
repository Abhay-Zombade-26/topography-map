import { useRef, useEffect } from "react";
import { gsap } from "gsap";

/* ═══════════════════════════════════════════════════════════════
   ABOUT — editorial statement on lime
   Same contract as before with HeroToAboutTransition:
     • section keeps id="about" and min-height:100vh
     • there are no <img> tags here any more (glass objects removed)
     • section is switched to visibility:visible by the transition; we
       watch inline style (MutationObserver) and play ONE entrance.
       Reverse scroll resets it so it replays cleanly.

   Look: one big statement over a cobalt disc (echoes the hero donut).
   Where the headline crosses the disc it flips to lime (a clipped
   duplicate of the headline, same layout, same transforms).
   Motion = hairlines draw, headline rises out of masks, disc opens
   from its centre, copy follows. Hover on the headline: letters near
   the cursor lift. The disc drifts slightly with the cursor.
   No images in this section any more.

   CTA is a plain <button>. Pass onCtaClick later, or wrap in a Link.
   ═══════════════════════════════════════════════════════════════ */

const LIME = "#D2FF00";
const INK = "#0B0B0C";
const COBALT = "#1B2FFF";

const PRINCIPLES = [
  { t: "FOUNDER-FIRST", d: "Just founders. No pitch decks." },
  { t: "LIVE IN WEEKS", d: "Not months." },
  { t: "FREE DEMO IN 2 HRS", d: "See it before you commit." },
];

function Letters({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, i) =>
        ch === " " ? (
          <span key={i} aria-hidden="true" style={{ display: "inline-block", width: "0.24em" }} />
        ) : (
          <span key={i} className="ab-ch" aria-hidden="true">
            {ch}
          </span>
        )
      )}
    </>
  );
}

const LINES = ["Software studio", "for founders", "who ship."];

function Headline({ clone = false }: { clone?: boolean }) {
  return (
    <h2
      className={clone ? "ab-h ab-h-clone" : "ab-h ab-h-main"}
      aria-hidden={clone ? "true" : undefined}
      aria-label={clone ? undefined : "Software studio for founders who ship."}
    >
      {LINES.map((l, i) => (
        <div key={l} className={`ab-line ab-l${i + 1}`}>
          <span className="ab-line-in" aria-hidden="true">
            <Letters text={l} />
          </span>
        </div>
      ))}
    </h2>
  );
}

type AboutProps = {
  ctaLabel?: string;
  onCtaClick?: () => void;
};

export default function About({ ctaLabel = "Book a free demo", onCtaClick }: AboutProps) {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (reduced) {
      section.classList.add("ab-static");
      return;
    }

    const q = <T extends Element>(sel: string) => Array.from(section.querySelectorAll<T>(sel));
    let played = false;
    let inView = false;
    const cleanups: Array<() => void> = [];

    const ctx = gsap.context(() => {
      /* ───────── the one entrance timeline ───────── */
      const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });

      // structure: hairlines draw across
      tl.fromTo(".ab-rule", { scaleX: 0 }, { scaleX: 1, duration: 1.2, ease: "power3.inOut", stagger: 0.12 }, 0);
      tl.fromTo(".ab-meta", { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.08 }, 0.25);

      // headline: each line rises out of its own mask
      // (main + clone copies move together: delay by line index)
      tl.fromTo(".ab-line-in", { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: (i: number) => (i % 3) * 0.1 }, 0.2);

      // cobalt disc opens from its centre (CSS var drives disc scale AND the lime clip radius)
      tl.fromTo(".ab-hwrap", { "--s": 0 }, { "--s": 1, duration: 1.5, ease: "power4.out" }, 0.45);
      tl.fromTo(".ab-orbit", { opacity: 0 }, { opacity: 1, duration: 0.8, ease: "power2.out" }, 1.4);

      // supporting copy, button, principles
      tl.fromTo(".ab-copy", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, 0.85);
      tl.fromTo(".ab-cta", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, 0.95);
      tl.fromTo(".ab-pr", { y: 22, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.08 }, 1.0);

      /* ───────── play when the section is VISIBLE (donut landed) AND on screen ───────── */
      const evaluate = () => {
        const visible = section.style.visibility !== "hidden"; // set inline by HeroToAboutTransition
        if (visible && inView && !played) {
          played = true;
          tl.play(0);
        } else if (!visible && played) {
          played = false;
          tl.pause(0);
        }
      };

      const io = new IntersectionObserver(
        ([e]) => {
          inView = !!e && e.isIntersecting;
          section.classList.toggle("ab-paused", !inView);
          evaluate();
        },
        { threshold: 0.2 }
      );
      io.observe(section);
      const mo = new MutationObserver(evaluate);
      mo.observe(section, { attributes: true, attributeFilter: ["style"] });
      cleanups.push(() => {
        io.disconnect();
        mo.disconnect();
      });

      /* ───────── interaction (fine pointers, on screen only) ───────── */
      if (fine) {
        const wrap = section.querySelector<HTMLElement>(".ab-hwrap")!;
        const mains = q<HTMLElement>(".ab-h-main .ab-ch");
        const clones = q<HTMLElement>(".ab-h-clone .ab-ch");
        const letters = mains.map((el, i) => ({
          el,
          y: gsap.quickTo([el, clones[i]], "y", { duration: 0.6, ease: "power3" }),
          r: gsap.quickTo([el, clones[i]], "rotation", { duration: 0.6, ease: "power3" }),
          cx: 0,
          cy: 0,
        }));
        let fs = 120;
        const measure = () => {
          fs = parseFloat(getComputedStyle(mains[0]).fontSize) || 120;
          for (const l of letters) {
            const b = l.el.getBoundingClientRect();
            l.cx = b.left + b.width / 2;
            l.cy = b.top + b.height / 2;
          }
        };
        const h = section.querySelector<HTMLElement>(".ab-h-main")!;
        let hovering = false;
        const onHEnter = () => {
          hovering = true;
          measure();
        };
        const onHMove = (e: PointerEvent) => {
          if (!hovering) return;
          const radius = fs * 1.5;
          for (const l of letters) {
            const d = Math.hypot(e.clientX - l.cx, e.clientY - l.cy);
            const k = Math.max(0, 1 - d / radius);
            const e2 = k * k * (3 - 2 * k); // smoothstep
            l.y(-e2 * fs * 0.12);
            l.r(e2 * (e.clientX < l.cx ? 4 : -4));
          }
        };
        const onHLeave = () => {
          hovering = false;
          for (const l of letters) (l.y(0), l.r(0));
        };
        h.addEventListener("pointerenter", onHEnter);
        h.addEventListener("pointermove", onHMove, { passive: true });
        h.addEventListener("pointerleave", onHLeave);

        const dx = gsap.quickTo(wrap, "--dx", { duration: 1.1, ease: "power3" });
        const dy = gsap.quickTo(wrap, "--dy", { duration: 1.1, ease: "power3" });
        const onMove = (e: PointerEvent) => {
          if (!inView) return;
          dx((e.clientX / window.innerWidth - 0.5) * 36);
          dy((e.clientY / window.innerHeight - 0.5) * 36);
        };
        const onLeave = () => (dx(0), dy(0));
        section.addEventListener("pointermove", onMove, { passive: true });
        section.addEventListener("pointerleave", onLeave);
        window.addEventListener("resize", measure);
        cleanups.push(() => {
          h.removeEventListener("pointerenter", onHEnter);
          h.removeEventListener("pointermove", onHMove);
          h.removeEventListener("pointerleave", onHLeave);
          section.removeEventListener("pointermove", onMove);
          section.removeEventListener("pointerleave", onLeave);
          window.removeEventListener("resize", measure);
        });
      }

      evaluate();
    }, section);

    return () => {
      cleanups.forEach((f) => f());
      ctx.revert();
    };
  }, []);

  const css = `
    .ab-root{--ink:${INK};--lime:${LIME};--cobalt:${COBALT};position:relative;min-height:100vh;width:100%;overflow:hidden;background:var(--lime);color:var(--ink)}
    .ab-inner{position:relative;min-height:100vh;box-sizing:border-box;display:flex;flex-direction:column;
      padding:clamp(4.6rem,10vh,6.4rem) clamp(1.1rem,3vw,3rem) 0}

    /* hairlines */
    .ab-rule{position:relative;z-index:3;display:block;height:1.5px;background:var(--ink);transform-origin:left}

    /* top meta row */
    .ab-top{position:relative;z-index:3;display:flex;justify-content:space-between;align-items:center;padding:.85rem 0 0;flex:none;
      font:600 .72rem/1 "Inter",system-ui,sans-serif;letter-spacing:.04em}
    .ab-top span:last-child{opacity:.65}

    /* statement */
    .ab-main{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;padding:clamp(1rem,3vh,2.4rem) 0}
    .ab-hwrap{--R:min(19vw,28vh);--cx:65%;--cy:54%;--s:1;--dx:0;--dy:0;position:relative}
    .ab-h{margin:0;font-family:"Anton",sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:-.012em;
      line-height:.9;font-size:min(9.4vw,16.5vh)}
    .ab-h-main{position:relative;z-index:1}
    .ab-h-main .ab-l2{color:var(--cobalt)}
    .ab-h-clone{position:absolute;left:0;top:0;width:100%;z-index:2;pointer-events:none;color:var(--lime);
      clip-path:circle(calc(var(--R) * var(--s)) at calc(var(--cx) + var(--dx) * 1px) calc(var(--cy) + var(--dy) * 1px))}
    .ab-line{overflow:hidden;padding:.1em 0;margin:-.1em 0}
    .ab-line-in{display:block;white-space:nowrap}
    .ab-ch{display:inline-block;will-change:transform}

    /* cobalt disc, sits behind the headline */
    .ab-disc{position:absolute;z-index:0;pointer-events:none;width:calc(var(--R) * 2);height:calc(var(--R) * 2);
      left:calc(var(--cx) - var(--R));top:calc(var(--cy) - var(--R));
      transform:translate(calc(var(--dx) * 1px),calc(var(--dy) * 1px)) scale(var(--s))}
    .ab-disc svg{display:block;width:100%;height:100%;overflow:visible}
    .ab-orbit{transform-box:fill-box;transform-origin:center;animation:ab-rot 48s linear infinite}
    .ab-paused .ab-orbit{animation-play-state:paused}

    .ab-lower{margin-top:clamp(1.2rem,3.6vh,2.6rem);display:flex;flex-direction:column;align-items:flex-start;gap:clamp(1rem,2.6vh,1.6rem)}
    .ab-copy{margin:0;max-width:36ch;font:500 clamp(1rem,1.3vw,1.25rem)/1.5 "Inter",system-ui,sans-serif}

    /* button: ink pill, label rolls up on hover, arrow slides */
    .ab-cta{appearance:none;border:0;cursor:pointer;position:relative;overflow:hidden;display:inline-flex;align-items:center;gap:.9rem;
      padding:.35rem .35rem .35rem 1.5rem;border-radius:999px;background:var(--ink);color:var(--lime);
      font:600 .95rem/1 "Inter",system-ui,sans-serif;letter-spacing:.01em}
    .ab-cta:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
    .ab-cta-label{position:relative;display:block;height:1.1em;overflow:hidden}
    .ab-cta-label span{display:block;height:1.1em;line-height:1.1;transition:transform .55s cubic-bezier(.16,1,.3,1)}
    .ab-cta:hover .ab-cta-label span,.ab-cta:focus-visible .ab-cta-label span{transform:translateY(-100%)}
    .ab-cta-icon{position:relative;overflow:hidden;width:2.6rem;height:2.6rem;border-radius:50%;background:var(--lime);color:var(--ink);display:grid;place-items:center;flex:none}
    .ab-cta-icon svg{grid-area:1/1;width:1rem;height:1rem;transition:transform .55s cubic-bezier(.16,1,.3,1)}
    .ab-cta-icon svg + svg{transform:translateX(-220%)}
    .ab-cta:hover .ab-cta-icon svg:first-child,.ab-cta:focus-visible .ab-cta-icon svg:first-child{transform:translateX(220%)}
    .ab-cta:hover .ab-cta-icon svg + svg,.ab-cta:focus-visible .ab-cta-icon svg + svg{transform:translateX(0)}

    /* principles ledger */
    .ab-bottom{flex:none;display:grid;grid-template-columns:repeat(3,1fr);border-top:1.5px solid var(--ink);
      margin:0 calc(clamp(1.1rem,3vw,3rem) * -1)}
    .ab-pr{position:relative;overflow:hidden;cursor:default;padding:clamp(.9rem,2.2vh,1.4rem) clamp(1.1rem,3vw,3rem);
      transition:color .4s cubic-bezier(.16,1,.3,1)}
    .ab-pr + .ab-pr{border-left:1.5px solid var(--ink)}
    .ab-pr::before{content:"";position:absolute;inset:0;background:var(--ink);transform:scaleY(0);transform-origin:bottom;
      transition:transform .5s cubic-bezier(.16,1,.3,1)}
    .ab-pr:hover::before{transform:scaleY(1)}
    .ab-pr:hover{color:var(--lime)}
    .ab-pr > *{position:relative}
    .ab-pr-t{font:400 clamp(1rem,1.4vw,1.4rem)/1 "Anton",sans-serif;letter-spacing:.04em}
    .ab-pr-d{font:500 .8rem/1.3 "Inter",system-ui,sans-serif;margin-top:.4rem;opacity:.8}

    @keyframes ab-rot{to{transform:rotate(360deg)}}

    @media (max-width:820px){
      .ab-h{font-size:clamp(2.6rem,13vw,5rem)}
      .ab-hwrap{--R:36vw;--cx:78%}
      .ab-bottom{grid-template-columns:1fr}
      .ab-pr + .ab-pr{border-left:0;border-top:1.5px solid var(--ink)}
      .ab-pr-d{display:none}
    }
    .ab-static .ab-orbit{animation:none}
    @media (prefers-reduced-motion:reduce){.ab-cta-label span,.ab-cta-icon svg,.ab-pr,.ab-pr::before{transition:none}}
  `;

  return (
    <section ref={sectionRef} id="about" data-nav-theme="lime" className="ab-root">
      <style>{css}</style>

      <div className="ab-inner">
        <span className="ab-rule" aria-hidden="true" />
        <div className="ab-top">
          <span className="ab-meta">About Altima</span>
          <span className="ab-meta">Software studio, 2025</span>
        </div>

        <div className="ab-main">
          <div className="ab-hwrap">
            <div className="ab-disc" aria-hidden="true">
              <svg viewBox="0 0 200 200">
                <circle cx="100" cy="100" r="100" fill={COBALT} />
                <circle cx="100" cy="100" r="76" fill="none" stroke={LIME} strokeOpacity=".3" strokeWidth=".7" />
                <circle cx="100" cy="100" r="52" fill="none" stroke={LIME} strokeOpacity=".3" strokeWidth=".7" />
                <circle cx="100" cy="100" r="22" fill="none" stroke={LIME} strokeWidth="9" />
                <g className="ab-orbit">
                  <circle cx="100" cy="24" r="3.2" fill={LIME} />
                </g>
              </svg>
            </div>
            <Headline />
            <Headline clone />
          </div>

          <div className="ab-lower">
            <p className="ab-copy">
              We partner with ambitious early-stage founders to design, engineer, and ship bold digital products that define their categories.
            </p>
            <button type="button" className="ab-cta" onClick={onCtaClick}>
              <span className="ab-cta-label">
                <span>{ctaLabel}</span>
                <span aria-hidden="true">{ctaLabel}</span>
              </span>
              <span className="ab-cta-icon" aria-hidden="true">
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 8h10M9 4l4 4-4 4" /></svg>
              </span>
            </button>
          </div>

        </div>

        <div className="ab-bottom">
          {PRINCIPLES.map((p) => (
            <div key={p.t} className="ab-pr">
              <div className="ab-pr-t">{p.t}</div>
              <div className="ab-pr-d">{p.d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}