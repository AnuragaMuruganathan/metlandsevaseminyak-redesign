"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { GateScene } from "./gateScene";
import BookingForm from "./BookingForm";
import { clock, sunsetMinutes } from "@/lib/sunset";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [set, setSet] = useState<number | null>(null);

  useEffect(() => setSet(sunsetMinutes()), []);

  useEffect(() => {
    const el = root.current!, cv = canvas.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let world: GateScene | undefined, dead = false, visible = true, progress = 0, ro: ResizeObserver | undefined;
    const run = () => { if (!world || reduce) return; if (visible && !document.hidden) world.start(); else world.stop(); };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    io.observe(el);

    // The poster paints first; the scene is fetched, built and compiled once the page is idle.
    const begin = async () => {
      try {
        const { createGateScene } = await import("./gateScene");
        if (dead) return;
        world = await createGateScene(cv);
      } catch { return; } // no WebGL: the still picture stays
      if (dead) { world.dispose(); return; }
      world.setProgress(progress);
      ro = new ResizeObserver(() => world!.resize());
      ro.observe(cv);
      world.resize();
      cv.dataset.ready = "true";
      run();
    };
    const idle = () => ("requestIdleCallback" in window ? requestIdleCallback(() => begin(), { timeout: 1500 }) : setTimeout(begin, 200));
    if (document.readyState === "complete") idle(); else addEventListener("load", idle, { once: true });

    const onMove = (e: PointerEvent) => { if (e.pointerType === "mouse") world?.setPointer((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2); };
    addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("visibilitychange", run);

    const ctx = gsap.context(() => {
      if (reduce) return;
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: true, onUpdate: (s) => { progress = s.progress; world?.setProgress(progress); } },
      })
        .to(".hero-first", { yPercent: -18, autoAlpha: 0, duration: 0.16 }, 0.06)
        .to(".hero-book", { y: 60, autoAlpha: 0, duration: 0.14 }, 0.04)
        .fromTo(".hero-second", { y: 50, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.16 }, 0.56)
        .to({}, { duration: 0.28 }, 0.72);
    }, el);

    return () => {
      dead = true;
      removeEventListener("load", idle);
      io.disconnect();
      ro?.disconnect();
      ctx.revert();
      world?.dispose();
      removeEventListener("pointermove", onMove);
      document.removeEventListener("visibilitychange", run);
    };
  }, []);

  return (
    <section className="hero" id="top" ref={root} aria-label="Welcome">
      <div className="hero-stage">
        <canvas ref={canvas} className="hero-canvas" aria-hidden="true" />
        <div className="hero-first">
          <h1>Five minutes from <span>the sunset</span></h1>
          <p>Metland Seva is a hotel in Seminyak, Bali, a short walk from the sand of Double Six Beach.</p>
        </div>
        <div className="hero-second">
          <h2>Double Six Beach faces west</h2>
          <p>{set
            ? <>Today the sun sets at <strong>{clock(set)}</strong>. It is a five-minute walk, so leave the lobby by <strong>{clock(set - 5)}</strong>.</>
            : "It is a five-minute walk from the lobby to the sand."}</p>
        </div>
        <div className="hero-book"><BookingForm /><a className="btn btn-sun hero-cta" href="#book">Check availability</a></div>
      </div>
      <div className="curtain" aria-hidden="true">
        <i data-side="l" /><i data-side="r" />
      </div>
    </section>
  );
}
