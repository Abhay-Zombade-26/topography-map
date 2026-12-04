/* ═══════════════════════════════════════════════════════════════
   UNIFIED SCROLL SYSTEM — LENIS + GSAP SCROLLTRIGGER SYNCHRONIZATION
   ═══════════════════════════════════════════════════════════════ */

import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
let rafCallback: ((time: number) => void) | null = null;
let refreshTimeout: ReturnType<typeof setTimeout> | null = null;

/**
 * Returns whether smooth scrolling should be disabled (reduced motion preference)
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Returns whether the primary input is touch
 */
export function isTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return "ontouchstart" in window || navigator.maxTouchPoints > 0;
}

/**
 * Get the global Lenis instance
 */
export function getLenis(): Lenis | null {
  return lenisInstance;
}

/**
 * Initialize Lenis and synchronize with GSAP ScrollTrigger
 */
export function initScroll(): Lenis | null {
  if (typeof window === "undefined") return null;
  if (lenisInstance) return lenisInstance;

  const reducedMotion = prefersReducedMotion();

  // Configure ScrollTrigger
  ScrollTrigger.config({
    ignoreMobileResize: true,
    autoRefreshEvents: "visibilitychange,DOMContentLoaded,load",
  });

  // Only normalize scroll on mobile touch devices where address bar jitter occurs
  if (isTouchDevice() && !reducedMotion) {
    ScrollTrigger.normalizeScroll({
      allowNestedScroll: true,
      momentum: () => 0.05,
    });
  }

  if (reducedMotion) {
    // With reduced motion, native instant scrolling is preserved
    return null;
  }

  // Create Lenis smooth-scroll instance
  lenisInstance = new Lenis({
    lerp: 0.1,
    wheelMultiplier: 1.0,
    touchMultiplier: 1.0,
    syncTouch: false, // Use native touch scrolling on phones
    autoRaf: false, // Driven strictly by GSAP ticker for zero desync
  });

  // Synchronize ScrollTrigger with Lenis
  lenisInstance.on("scroll", () => {
    ScrollTrigger.update();
  });

  // Bind Lenis animation frame directly into GSAP's high-precision ticker
  rafCallback = (time: number) => {
    lenisInstance?.raf(time * 1000);
  };
  gsap.ticker.add(rafCallback);
  gsap.ticker.lagSmoothing(0);

  // Hook central refresh on initial load
  waitForAntonFont().then(() => {
    refreshScroll(true);
  });

  return lenisInstance;
}

/**
 * Ensure Anton font is loaded before measuring letter-based timelines (Process & Team)
 */
export async function waitForAntonFont(): Promise<void> {
  if (typeof document === "undefined" || !("fonts" in document)) return;
  try {
    await document.fonts.load('1em "Anton"');
  } catch {
    // Fall back gracefully if font loading API fails
  }
}

/**
 * Centralized, debounced ScrollTrigger refresh to prevent layout thrash
 */
export function refreshScroll(immediate = false): void {
  if (typeof window === "undefined") return;

  if (refreshTimeout) {
    clearTimeout(refreshTimeout);
    refreshTimeout = null;
  }

  const run = () => {
    ScrollTrigger.refresh();
  };

  if (immediate) {
    run();
  } else {
    refreshTimeout = setTimeout(run, 150);
  }
}

/**
 * Smoothly scroll to a target selector, DOM element, or pixel offset
 */
export function scrollToTarget(
  target: string | HTMLElement | number,
  options?: {
    offset?: number;
    duration?: number;
    immediate?: boolean;
    lock?: boolean;
    onComplete?: () => void;
  }
): void {
  if (lenisInstance) {
    lenisInstance.scrollTo(target, options);
  } else if (typeof window !== "undefined") {
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "smooth" });
    } else if (typeof target === "string") {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: "smooth" });
    } else if (target instanceof HTMLElement) {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }
}

/**
 * Clean up Lenis and listeners on application destroy
 */
export function destroyScroll(): void {
  if (refreshTimeout) {
    clearTimeout(refreshTimeout);
    refreshTimeout = null;
  }
  if (rafCallback) {
    gsap.ticker.remove(rafCallback);
    rafCallback = null;
  }
  if (lenisInstance) {
    lenisInstance.destroy();
    lenisInstance = null;
  }
}
