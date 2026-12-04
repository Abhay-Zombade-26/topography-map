/* ═══════════════════════════════════════════════════════════════
   SCROLL CONFIGURATION — SINGLE SOURCE OF TRUTH FOR PAGE PACING
   All lengths defined in Viewport Heights (vh) or exact pixels.
   Enforces "Smooth and Medium" award-site pacing.
   ═══════════════════════════════════════════════════════════════ */

export interface ScrollBudget {
  /** Total height of the pinned/sticky track in vh */
  vh: number;
  /** Fixed extra px pin duration, if any */
  pinPx?: number;
  /** Description of pacing intent */
  description: string;
}

export const SCROLL_CONFIG = {
  hero: {
    vh: 220, // Shortened from 300vh: removes dead hold after dot hits 6 o'clock
    handoffProgress: 0.7, // 70% of hero scroll completes clock orbit
    scrub: 0.55,
    description: "Clock zoom-out and 12-to-6 o'clock minute hand + dot orbit",
  },
  heroToAbout: {
    pinPx: 600, // Kept at 600px for buttery smooth vector donut expansion
    scrub: 0.6,
    description: "Ball glide -> SVG donut expand -> lime flood -> About reveal",
  },
  about: {
    vh: 100, // Natural viewport height
    description: "Liquid brush mask reveal + magnetic headline",
  },
  services: {
    vh: 130, // Shortened from 150vh: snappier drawer lift and marquee clip
    scrub: 0.5,
    description: "Sticky 100vh with drawer raise and clip-path marquee reveal",
  },
  process: {
    vh: 400, // Shortened from ~600vh: intro hold 0.7vh, route factor ~0.60
    introHoldVh: 0.7,
    routeFactor: 0.6,
    scrub: 0.7,
    description: "Curved camera route across 4 stages with dynamic scattered notes",
  },
  team: {
    vh: 360, // Shortened from 520vh (/about page only)
    scrub: 0.6,
    description: "The Crew Reel: letter assembly -> curtain rise -> crew sweep -> interactive lineup",
  },
  work: {
    vh: 100,
    description: "Featured project cases (natural scroll)",
  },
  contact: {
    vh: 100,
    description: "Contact and footer section",
  },
} as const;

/** Total target home page scroll budget */
export const MAX_TOTAL_HOME_VH = 1400; // ~14 screen heights maximum
