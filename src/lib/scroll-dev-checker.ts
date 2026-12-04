/* ═══════════════════════════════════════════════════════════════
   SCROLL DEV CHECKER — DIAGNOSTIC & OVERLAP DETECTOR
   Dev-only tool to inspect all ScrollTrigger instances, verify
   start/end intervals, identify overlaps, and check scroll budgets.
   ═══════════════════════════════════════════════════════════════ */

import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SCROLL_CONFIG, MAX_TOTAL_HOME_VH } from "@/config/scroll";

export interface ScrollAuditRow {
  trigger: string;
  start: number;
  end: number;
  durationPx: number;
  pin: boolean;
  scrub: number | boolean | undefined;
  anticipatePin?: number;
}

/**
 * Audit all registered ScrollTrigger instances and print diagnostic table
 */
export function auditScrollTriggers(): void {
  if (typeof window === "undefined" || !import.meta.env.DEV) return;

  const triggers = ScrollTrigger.getAll();
  const vh = window.innerHeight;
  const scrollHeight = document.documentElement.scrollHeight;
  const totalVh = Math.round((scrollHeight / vh) * 100) / 100;

  console.groupCollapsed(`%c[Scroll Audit] ${triggers.length} ScrollTriggers · Total: ${totalVh}vh (${scrollHeight}px)`, "color: #D2FF00; background: #0B0B0C; font-weight: bold; padding: 2px 6px; border-radius: 4px;");

  const rows: ScrollAuditRow[] = triggers.map((st) => {
    const el = st.trigger as HTMLElement | null;
    const id = el?.id ? `#${el.id}` : el?.className ? `.${String(el.className).split(" ")[0]}` : el?.tagName || "unnamed";
    return {
      trigger: id,
      start: Math.round(st.start),
      end: Math.round(st.end),
      durationPx: Math.round(st.end - st.start),
      pin: Boolean(st.pin),
      scrub: st.vars.scrub,
      anticipatePin: st.vars.anticipatePin,
    };
  });

  console.table(rows);

  // Check for pinned ranges that overlap
  const pinned = rows.filter((r) => r.pin).sort((a, b) => a.start - b.start);
  for (let i = 0; i < pinned.length - 1; i++) {
    const curr = pinned[i];
    const next = pinned[i + 1];
    if (curr && next && curr.end > next.start) {
      console.warn(
        `%c⚠️ PIN COLLISION: "${curr.trigger}" [${curr.start}px..${curr.end}px] overlaps with "${next.trigger}" [${next.start}px..${next.end}px] by ${curr.end - next.start}px!`,
        "color: #FF5555; font-weight: bold;"
      );
    }
  }

  // Check total home page height budget
  if (window.location.pathname === "/" && totalVh > MAX_TOTAL_HOME_VH / 100) {
    console.warn(
      `%c⚠️ SCROLL BUDGET EXCEEDED: Home page is ${totalVh}vh (Budget: ${MAX_TOTAL_HOME_VH / 100}vh)`,
      "color: #FFAA00; font-weight: bold;"
    );
  } else {
    console.log(
      `%c✅ Page height is within budget: ${totalVh}vh (Budget: ${MAX_TOTAL_HOME_VH / 100}vh)`,
      "color: #D2FF00; font-weight: bold;"
    );
  }

  console.groupEnd();
}

/**
 * Register dev-mode keyboard shortcut and post-load diagnostic
 */
export function initScrollDevChecker(): void {
  if (typeof window === "undefined" || !import.meta.env.DEV) return;

  // Run audit after initial layout settles
  window.addEventListener("load", () => {
    setTimeout(auditScrollTriggers, 1200);
  });

  // Also expose to window for immediate manual inspection in DevTools
  (window as unknown as { auditScroll: () => void }).auditScroll = auditScrollTriggers;
}
