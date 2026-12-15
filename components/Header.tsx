"use client";
import { useEffect, useRef, useState } from "react";
import { nav } from "@/lib/data";
import Pic from "./Pic";

export default function Header() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const btn = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)), { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main > section[id]").forEach((s) => io.observe(s));
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); btn.current?.focus(); } };
    const mq = matchMedia("(min-width: 1100px)");
    const wide = () => mq.matches && setOpen(false);
    document.body.style.overflow = "hidden";
    addEventListener("keydown", key);
    mq.addEventListener("change", wide);
    return () => { document.body.style.overflow = ""; removeEventListener("keydown", key); mq.removeEventListener("change", wide); };
  }, [open]);

  return (
    <header className="header" data-open={open}>
      <a className="header-logo" href="#top" onClick={() => setOpen(false)}><Pic name="logo" alt="Metland Seva Seminyak, back to top" eager /></a>
      <button ref={btn} className="menu-btn" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="site-nav" className="nav" aria-label="Main">
        {nav.map((n) => (
          <a key={n.href} href={n.href} aria-current={active === n.href ? "location" : undefined} onClick={() => setOpen(false)}>{n.label}</a>
        ))}
      </nav>
      <a className="btn btn-sun header-book" href="#book" onClick={() => setOpen(false)}>Book a room</a>
    </header>
  );
}
