"use client";
import { useEffect, useId, useState } from "react";
import { BOOKING } from "@/lib/data";

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const noon = (s: string) => new Date(`${s}T12:00`);
const plus = (s: string, n: number) => { const d = noon(s); d.setDate(d.getDate() + n); return iso(d); };

/** Sends dates, guests and promo code to the hotel's own booking engine, with the parameters it expects. */
export default function BookingForm() {
  const id = useId();
  const [today, setToday] = useState("");
  const [inn, setIn] = useState("");
  const [out, setOut] = useState("");
  const [error, setError] = useState("");
  useEffect(() => setToday(iso(new Date())), []);

  function fail(msg: string, field: string) {
    setError(msg);
    document.getElementById(id + field)?.focus();
  }
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    if (!inn) return fail("Choose a check-in date.", "in");
    if (inn < today) return fail("Check-in can't be in the past.", "in");
    if (out && out <= inn) return fail("Check-out must be after check-in.", "out");
    setError("");
    const q = new URLSearchParams({ checkin: inn });
    if (out) q.set("duration", String(Math.round((+noon(out) - +noon(inn)) / 864e5)));
    q.set("adult", String(f.get("adult")));
    const promo = String(f.get("promo") || "").trim();
    if (promo) q.set("promocode", promo);
    window.open(`${BOOKING}?${q}`, "_blank", "noopener");
  }

  return (
    <form className="booking" onSubmit={submit} noValidate aria-label="Check availability">
      <div className="field">
        <label htmlFor={`${id}in`}>Check-in</label>
        <input id={`${id}in`} type="date" name="checkin" autoComplete="off" min={today || undefined} value={inn} aria-invalid={!!error} aria-describedby={`${id}err`}
          onChange={(e) => { const v = e.target.value; setIn(v); setError(""); if (v && (!out || out <= v)) setOut(plus(v, 1)); }} />
      </div>
      <div className="field">
        <label htmlFor={`${id}out`}>Check-out</label>
        <input id={`${id}out`} type="date" name="checkout" autoComplete="off" min={inn ? plus(inn, 1) : today || undefined} value={out} aria-describedby={`${id}err`}
          onChange={(e) => { setOut(e.target.value); setError(""); }} />
      </div>
      <div className="field">
        <label htmlFor={`${id}ad`}>Guests</label>
        <select id={`${id}ad`} name="adult" defaultValue="2">{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n > 1 ? `${n} adults` : "1 adult"}</option>)}</select>
      </div>
      <div className="field">
        <label htmlFor={`${id}pr`}>Promo code</label>
        <input id={`${id}pr`} name="promo" placeholder="Optional" autoComplete="off" spellCheck={false} />
      </div>
      <button className="btn btn-sun" type="submit">Check availability</button>
      <p className="form-error" id={`${id}err`} role="alert">{error}</p>
    </form>
  );
}
