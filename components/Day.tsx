"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { day, extras } from "@/lib/data";
import Pic from "./Pic";

gsap.registerPlugin(ScrollTrigger);

// The frame re-crops itself for each place: wide for the pool, square for the table,
// a tall doorway for the spa, wide again for the roof. Values are insets in % (top, sides, bottom).
const CROP = [[11, 0, 11], [3, 6, 3], [0, 17, 0], [8, 0, 8]];
const SKY = ["#0f3d3b", "#14343a", "#272733", "#1d1a22"];

export default function Day() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1000px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)", () => {
      const imgs = gsap.utils.toArray<HTMLElement>(".day-morph img", el);
      const items = gsap.utils.toArray<HTMLElement>(".day-item", el);
      const head = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--head")) || 72;
      const state = { f: 0 };
      const ease = gsap.parseEase("power2.inOut");
      const draw = () => {
        const i = Math.min(2, Math.floor(state.f)), raw = state.f - i;
        const t = ease(gsap.utils.clamp(0, 1, (raw - 0.22) / 0.56)); // hold, melt, hold
        const [y0, x, y1] = CROP[i].map((v, k) => (v + (CROP[i + 1][k] - v) * t).toFixed(2));
        frame.current!.style.clipPath = `inset(${y0}% ${x}% ${y1}%)`;
        imgs.forEach((im, k) => {
          const o = k === i ? 1 : k === i + 1 ? gsap.utils.clamp(0, 1, (t - 0.3) / 0.4) : 0;
          im.style.opacity = String(o);
          im.style.transform = `scale(${1.14 - 0.1 * gsap.utils.clamp(0, 1, (state.f - k + 1) / 2)})`;
          im.style.visibility = o ? "visible" : "hidden";
        });
        // The words change with the picture: a quick handover at the middle of the melt.
        items.forEach((it, k) => {
          const o = k === i ? gsap.utils.clamp(0, 1, (0.5 - t) / 0.16) : k === i + 1 ? gsap.utils.clamp(0, 1, (t - 0.5) / 0.16) : 0;
          it.style.opacity = String(o);
          it.style.transform = `translateY(${k === i ? (o - 1) * 26 : (1 - o) * 26}px)`;
          it.style.pointerEvents = o > 0.5 ? "auto" : "none";
        });
        el.style.backgroundColor = gsap.utils.interpolate(SKY[i], SKY[i + 1], t);
      };
      const tween = gsap.to(state, { f: 3, ease: "none", onUpdate: draw, scrollTrigger: { trigger: track.current, start: () => `top ${head()}px`, end: "bottom bottom", scrub: 0.4, invalidateOnRefresh: true } });
      draw();
      // Keyboard users: a focused link scrolls its own place into view.
      const focus = (e: FocusEvent) => {
        const k = items.findIndex((it) => it.contains(e.target as Node)), st = tween.scrollTrigger!;
        if (k >= 0 && (e.target as HTMLElement).matches(":focus-visible")) scrollTo({ top: st.start + ((st.end - st.start) * k) / 3 });
      };
      el.addEventListener("focusin", focus);
      return () => {
        el.removeEventListener("focusin", focus);
        el.style.backgroundColor = "";
        items.forEach((it) => it.removeAttribute("style"));
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="day" id="facilities" ref={root} tabIndex={-1} aria-labelledby="day-h">
      <div className="day-track" ref={track}>
        <div className="wrap day-stage">
        <div className="day-head" data-rise>
          <h2 id="day-h">You could spend the day in</h2>
          <p>A pool on the ground floor, another on the roof, and lunch and a spa in between.</p>
        </div>
        <div className="day-morph" ref={frame} aria-hidden="true">
          {day.map((d, i) => <div key={d.id} className="day-shot"><Pic name={d.img} alt="" sizes="50vw" faded={i > 0} /></div>)}
        </div>
        <div className="day-list">
          {day.map((d, i) => (
            <article key={d.id} className="day-item">
              <div className="day-own">
                <div data-form={i}><Pic name={d.img} alt={d.alt} sizes="(min-width: 700px) 46vw, 92vw" /></div>
              </div>
              <div>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
                <ul>{d.facts.map((f) => <li key={f}>{f}</li>)}</ul>
                {d.link && <p><a className="link" href={d.link.href} target="_blank" rel="noopener">{d.link.label}</a></p>}
              </div>
            </article>
          ))}
        </div>
        </div>
      </div>
      <div className="wrap extras">
        {extras.map((x) => (
          <article key={x.name} className="extra">
            <div className="extra-img" data-gate><Pic name={x.img} alt={x.alt} sizes="(min-width: 900px) 30vw, 50vw" /></div>
            <h3>{x.name}</h3>
            <p>{x.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
