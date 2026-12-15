"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

/** Smooth scrolling, in-page navigation and the shared scroll choreography. */
export default function Motion() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let lenis: Lenis | undefined;
    const tick = (t: number) => lenis?.raf(t * 1000);

    const go = (hash: string, instant = false) => {
      const el = hash === "#top" ? document.body : document.getElementById(hash.slice(1));
      if (!el) return false;
      const y = hash === "#top" ? 0 : el.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
      if (lenis && !instant) lenis.scrollTo(y, { duration: Math.min(1.8, 0.7 + Math.abs(y - scrollY) / 6000) });
      else if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo({ top: y, behavior: "instant" });
      if (hash !== "#top") el.focus({ preventScroll: true });
      return true;
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const hash = a.getAttribute("href")!;
      if (go(hash)) {
        e.preventDefault();
        history.pushState(null, "", hash === "#top" ? location.pathname : hash);
      }
    };
    const onPop = () => go(location.hash || "#top", true);
    document.addEventListener("click", onClick);
    addEventListener("popstate", onPop);

    const ctx = gsap.context(() => {
      if (reduce) return;
      lenis = new Lenis({ lerp: 0.11 });
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const below = (g: Element) => g.getBoundingClientRect().top >= innerHeight;
      // Type rises part by part; only what is still below the fold is ever hidden.
      gsap.utils.toArray<HTMLElement>("[data-rise]").filter(below).forEach((g) =>
        gsap.fromTo(g.children, { y: 34, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out", stagger: 0.08, clearProps: "transform,opacity", scrollTrigger: { trigger: g, start: "top 92%", once: true } }));
      // Pictures open like the split gate: two halves parting from the centre.
      gsap.utils.toArray<HTMLElement>("[data-gate]").filter(below).forEach((g) =>
        gsap.fromTo(g, { "--o": 0.4 }, { "--o": 1, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: g, start: "top 92%", once: true } }));
      gsap.utils.toArray<HTMLElement>("[data-gate-scrub]").forEach((g) =>
        gsap.fromTo(g, { "--o": 0.06 }, { "--o": 1, ease: "none", scrollTrigger: { trigger: g, start: "top 92%", end: "top 18%", scrub: true } }));
      gsap.utils.toArray<HTMLElement>("[data-drift]").forEach((g) => {
        const n = Number(g.dataset.drift);
        gsap.fromTo(g, { yPercent: n }, { yPercent: -n, ease: "none", scrollTrigger: { trigger: g.parentElement!, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });

    document.fonts.ready.then(() => ScrollTrigger.refresh());
    const t = location.hash ? setTimeout(() => go(location.hash, true), 200) : undefined;
    return () => {
      clearTimeout(t);
      document.removeEventListener("click", onClick);
      removeEventListener("popstate", onPop);
      gsap.ticker.remove(tick);
      lenis?.destroy();
      ctx.revert();
    };
  }, []);
  return null;
}
