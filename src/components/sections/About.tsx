import { useRef, useEffect, useState } from "react";
import { gsap } from "gsap";

/* ═══════════════════════════════════════════════════════════════
   ABOUT — editorial statement on lime
   Same contract as before with HeroToAboutTransition:
     • section keeps id="about" and min-height:100vh
     • there are no <img> tags here any more (glass objects removed)
     • section is switched to visibility:visible by the transition; we
       watch inline style (MutationObserver) and play ONE entrance.
       Reverse scroll resets it so it replays cleanly.

   Look: one big statement on the left. On the right, "What we believe":
   four short statements about how the studio thinks (not the process,
   not the promises, both live elsewhere on the page). One statement is
   open at a time: hover or focus opens its line, the others dim. Cobalt
   is only an accent (headline line, open marker).
   Motion = hairlines draw, headline rises out of masks, statements
   rise in. Hover: headline letters near the cursor lift.
   No images in this section.
   NOTE: the belief copy is draft copy. Edit BELIEFS to match the studio.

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

function Headline() {
  return (
    <h2 className="ab-h ab-h-main" aria-label="Software studio for founders who ship.">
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

const BELIEFS = [
  { t: "Small team. Direct line.", d: "You talk to the people building your product, not to account managers." },
  { t: "Real software, not mockups.", d: "Working product in front of you early, so decisions are made on something you can click." },
  { t: "Built to be owned.", d: "Clean code and a clear handover. The product stays yours, whoever maintains it." },
  { t: "Honest about scope.", d: "We say what fits the time and budget, and what does not, before we start." },
];

type AboutProps = {
  ctaLabel?: string;
  onCtaClick?: () => void;
};

export default function About({ ctaLabel = "Book a free demo", onCtaClick }: AboutProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);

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
      tl.fromTo(".ab-line-in", { yPercent: 115 }, { yPercent: 0, duration: 1.2, stagger: 0.1 }, 0.2);

      // beliefs: hairlines draw, statements rise
      tl.fromTo(".ab-bl-head", { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9 }, 0.7);
      tl.fromTo(".ab-bl-rule", { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: "power3.inOut", stagger: 0.1 }, 0.7);
      tl.fromTo(".ab-bl-t", { y: 26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.1 }, 0.85);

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

      /* ───────── headline hover: letters near the cursor lift (fine pointers, on screen only) ───────── */
      if (fine) {
        const h = section.querySelector<HTMLElement>(".ab-h-main")!;
        const mains = q<HTMLElement>(".ab-h-main .ab-ch");
        const letters = mains.map((el) => ({
          el,
          y: gsap.quickTo(el, "y", { duration: 0.6, ease: "power3" }),
          r: gsap.quickTo(el, "rotation", { duration: 0.6, ease: "power3" }),
          ox: 0, // centre, relative to the headline box
          oy: 0,
        }));
        let fs = 120;
        const measure = () => {
          const hb = h.getBoundingClientRect();
          fs = parseFloat(getComputedStyle(mains[0]).fontSize) || 120;
          for (const l of letters) {
            const b = l.el.getBoundingClientRect();
            l.ox = b.left - hb.left + b.width / 2;
            l.oy = b.top - hb.top + b.height / 2;
          }
        };
        const onEnter = () => measure();
        const onMove = (e: PointerEvent) => {
          if (!inView) return;
          const hb = h.getBoundingClientRect();
          const radius = fs * 1.5;
          for (const l of letters) {
            const cx = hb.left + l.ox;
            const cy = hb.top + l.oy;
            const k = Math.max(0, 1 - Math.hypot(e.clientX - cx, e.clientY - cy) / radius);
            const s2 = k * k * (3 - 2 * k);
            l.y(-s2 * fs * 0.12);
            l.r(s2 * (e.clientX < cx ? 4 : -4));
          }
        };
        const onLeave = () => letters.forEach((l) => (l.y(0), l.r(0)));
        section.addEventListener("pointerenter", onEnter);
        section.addEventListener("pointermove", onMove, { passive: true });
        section.addEventListener("pointerleave", onLeave);
        window.addEventListener("resize", measure);
        cleanups.push(() => {
          section.removeEventListener("pointerenter", onEnter);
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
    .ab-root{--ink:${INK};--lime:${LIME};--cobalt:${COBALT};--pad:clamp(1.1rem,3vw,3rem);position:relative;min-height:100vh;width:100%;overflow:hidden;background:var(--lime);color:var(--ink)}
    .ab-inner{position:relative;min-height:100vh;box-sizing:border-box;display:flex;flex-direction:column;
      padding:clamp(4.6rem,10vh,6.4rem) var(--pad) 0}

    /* hairlines */
    .ab-rule{position:relative;z-index:3;display:block;height:1.5px;background:var(--ink);transform-origin:left}

    /* top meta row */
    .ab-top{position:relative;z-index:3;display:flex;justify-content:space-between;align-items:center;padding:.85rem 0 0;flex:none;
      font:600 .72rem/1 "Inter",system-ui,sans-serif;letter-spacing:.04em}
    .ab-top span:last-child{opacity:.65}

    /* statement */
    .ab-main{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;padding:clamp(1rem,3vh,2.4rem) 0}
    .ab-hwrap{position:relative}
    .ab-h{margin:0;font-family:"Anton",sans-serif;font-weight:400;text-transform:uppercase;letter-spacing:-.012em;
      line-height:.9;font-size:min(9.4vw,16.5vh);pointer-events:none}
    .ab-h-main{position:relative;z-index:2}
    .ab-h-main .ab-l2{color:var(--cobalt)}
    .ab-line{overflow:hidden;padding:.1em 0;margin:-.1em 0}
    .ab-line-in{display:block;white-space:nowrap}
    .ab-ch{display:inline-block;will-change:transform}

    /* beliefs: right column, bottom aligned, one open at a time */
    .ab-beliefs{position:absolute;z-index:1;right:0;top:.6rem;bottom:clamp(.4rem,1.5vh,1rem);width:min(35%,36rem);
      display:flex;flex-direction:column}
    .ab-bl-head{margin:0 0 .8rem;font:600 .72rem/1 "Inter",system-ui,sans-serif;letter-spacing:.04em;display:flex;justify-content:space-between}
    .ab-bl-head span:last-child{opacity:.6}
    .ab-bl-list{list-style:none;margin:0;padding:0;flex:1;min-height:0;display:flex;flex-direction:column}
    .ab-bl{position:relative;flex:1 1 0;min-height:0;transition:flex-grow .6s cubic-bezier(.16,1,.3,1),opacity .5s cubic-bezier(.16,1,.3,1);cursor:default;outline:none;padding:clamp(.6rem,1.6vh,1rem) 0 clamp(.6rem,1.6vh,1rem) 1.6rem;
      opacity:.38}
    .ab-bl.is-on{flex-grow:1.9}
    .ab-bl.is-on,.ab-bl:focus-visible{opacity:1}
    .ab-bl:focus-visible{outline:2px solid var(--ink);outline-offset:2px}
    .ab-bl-rule{position:absolute;left:0;right:0;top:0;height:1.5px;background:var(--ink);transform-origin:left}
    .ab-bl::before{content:"";position:absolute;left:0;top:clamp(1.3rem,3.2vh,2rem);width:.6rem;height:.6rem;background:var(--cobalt);
      transform:scale(0);transition:transform .5s cubic-bezier(.16,1,.3,1)}
    .ab-bl.is-on::before{transform:scale(1)}
    .ab-bl-t{font:400 clamp(1.4rem,2.55vw,3rem)/1.02 "Anton",sans-serif;text-transform:uppercase;letter-spacing:-.005em}
    .ab-bl-d{display:grid;grid-template-rows:0fr;transition:grid-template-rows .55s cubic-bezier(.16,1,.3,1)}
    .ab-bl.is-on .ab-bl-d{grid-template-rows:1fr}
    .ab-bl-d > p{overflow:hidden;margin:0;font:500 clamp(.78rem,.95vw,.92rem)/1.45 "Inter",system-ui,sans-serif;max-width:40ch}
    .ab-bl.is-on .ab-bl-d > p{padding-top:.45rem}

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
      margin:0 calc(var(--pad) * -1)}
    .ab-pr{position:relative;overflow:hidden;cursor:default;padding:clamp(.9rem,2.2vh,1.4rem) var(--pad);
      transition:color .4s cubic-bezier(.16,1,.3,1)}
    .ab-pr + .ab-pr{border-left:1.5px solid var(--ink)}
    .ab-pr::before{content:"";position:absolute;inset:0;background:var(--ink);transform:scaleY(0);transform-origin:bottom;
      transition:transform .5s cubic-bezier(.16,1,.3,1)}
    .ab-pr:hover::before{transform:scaleY(1)}
    .ab-pr:hover{color:var(--lime)}
    .ab-pr > *{position:relative}
    .ab-pr-t{font:400 clamp(1rem,1.4vw,1.4rem)/1 "Anton",sans-serif;letter-spacing:.04em}
    .ab-pr-d{font:500 .8rem/1.3 "Inter",system-ui,sans-serif;margin-top:.4rem;opacity:.8}


    @media (max-width:820px){
      .ab-h{font-size:clamp(2.6rem,13vw,5rem)}
      .ab-beliefs{position:relative;right:auto;bottom:auto;width:100%;margin-top:1.6rem}
      .ab-bl{opacity:1;flex:none}
      .ab-bl-d{grid-template-rows:1fr}
      .ab-bl::before{transform:scale(1)}
      .ab-bottom{grid-template-columns:1fr}
      .ab-pr + .ab-pr{border-left:0;border-top:1.5px solid var(--ink)}
      .ab-pr-d{display:none}
    }
    @media (prefers-reduced-motion:reduce){.ab-cta-label span,.ab-cta-icon svg,.ab-pr,.ab-pr::before,.ab-bl,.ab-bl::before,.ab-bl-d{transition:none}}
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
            <Headline />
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


          <aside className="ab-beliefs" aria-label="What we believe">
            <div className="ab-bl-head">
              <span>What we believe</span>
            </div>
            <ul className="ab-bl-list" onPointerLeave={() => setActive(0)}>
              {BELIEFS.map((b, i) => (
                <li
                  key={b.t}
                  className={`ab-bl${active === i ? " is-on" : ""}`}
                  tabIndex={0}
                  onPointerEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                >
                  <span className="ab-bl-rule" aria-hidden="true" />
                  <div className="ab-bl-t">{b.t}</div>
                  <div className="ab-bl-d">
                    <p>{b.d}</p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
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