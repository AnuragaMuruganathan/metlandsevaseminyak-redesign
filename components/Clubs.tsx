"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { clubs, wa } from "@/lib/data";
import Pic from "./Pic";

gsap.registerPlugin(ScrollTrigger);

export default function Clubs() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = root.current!, r = rail.current!;
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1000px) and (min-height: 620px) and (hover: hover) and (prefers-reduced-motion: no-preference)", () => {
      const dist = () => Math.max(0, r.scrollWidth - document.documentElement.clientWidth);
      const size = () => el.style.setProperty("--run", `${dist()}px`);
      el.dataset.run = "true";
      size();
      ScrollTrigger.addEventListener("refreshInit", size);
      const head = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--head")) || 72;
      const st = { trigger: el, start: () => `top ${head()}px`, end: "bottom bottom", scrub: true, invalidateOnRefresh: true };
      gsap.to(r, { x: () => -dist(), ease: "none", scrollTrigger: { ...st } });
      gsap.fromTo(r.querySelectorAll("img"), { xPercent: -6 }, { xPercent: 6, ease: "none", scrollTrigger: { ...st } });
      // Keyboard users: bring the focused card into view along the rail.
      const focus = (e: FocusEvent) => {
        const card = (e.target as HTMLElement).closest("li");
        if (!card || !(e.target as HTMLElement).matches(":focus-visible")) return;
        r.parentElement!.scrollLeft = 0;
        scrollTo({ top: el.getBoundingClientRect().top + scrollY - head() + Math.min(dist(), Math.max(0, card.offsetLeft - 80)) });
      };
      r.addEventListener("focusin", focus);
      return () => { delete el.dataset.run; ScrollTrigger.removeEventListener("refreshInit", size); r.removeEventListener("focusin", focus); };
    });
    return () => mm.revert();
  }, []);

  return (
    <section className="clubs" id="beach-clubs" ref={root} tabIndex={-1} aria-labelledby="clubs-h">
      <div className="clubs-sticky">
        <div className="clubs-head" data-rise>
          <h2 id="clubs-h">Your room key opens other doors</h2>
          <p>Guests get in free at five beach clubs and pay less at two of Bali&rsquo;s best days out.</p>
        </div>
        <div className="clubs-view">
          <ul className="clubs-rail" ref={rail}>
            {clubs.map((c) => (
              <li key={c.name} className="club">
                <div className="club-img"><Pic name={c.img} alt={c.alt} sizes="(min-width: 1000px) 46vw, 82vw" /></div>
                <div className="club-text">
                  <h3>{c.name}</h3>
                  <p className="club-perk">{c.perk}</p>
                  <p>{c.text}</p>
                  <a className="link" href={wa(`Hi, I'd like to use my guest benefit at ${c.name}`)} target="_blank" rel="noopener">Arrange a visit<span className="sr"> to {c.name} on WhatsApp</span></a>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
