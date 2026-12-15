"use client";
import { useRef, useState } from "react";
import { BOOKING, rooms } from "@/lib/data";
import Pic from "./Pic";

export default function Rooms() {
  const [room, setRoom] = useState(0);
  const [shot, setShot] = useState(0);
  const [prev, setPrev] = useState<string | null>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const r = rooms[room], img = r.images[shot];

  const show = (ri: number, si: number) => {
    if (ri === room && si === shot) return;
    setPrev(img.src);
    setRoom(ri);
    setShot(si);
  };
  const onKey = (e: React.KeyboardEvent) => {
    const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    const n = e.key === "Home" ? 0 : e.key === "End" ? rooms.length - 1 : d ? (room + d + rooms.length) % rooms.length : -1;
    if (n < 0) return;
    e.preventDefault();
    show(n, 0);
    tabs.current[n]?.focus();
  };

  return (
    <section className="rooms" id="rooms" tabIndex={-1} aria-labelledby="rooms-h">
      <div className="wrap rooms-head" data-rise>
        <h2 id="rooms-h">Five rooms to come back to</h2>
        <p>Every room has free Wi-Fi, coffee and tea, good linen and 24-hour service. Parking is free.</p>
      </div>
      <div className="wrap rooms-grid">
        <div className="rooms-stage">
          <div className="rooms-frame" data-gate>
            {prev && <div className="rooms-img"><Pic name={prev} alt="" sizes="(min-width: 1000px) 62vw, 100vw" /></div>}
            <div className="rooms-img rooms-img-new" key={img.src} data-swap={prev ? "" : undefined}>
              <Pic name={img.src} alt={img.alt} sizes="(min-width: 1000px) 62vw, 100vw" />
            </div>
          </div>
          <div className="rooms-thumbs" role="group" aria-label={`${r.name} photos`}>
            {r.images.map((im, i) => (
              <button key={im.src} type="button" aria-pressed={i === shot} aria-label={`Show photo ${i + 1}: ${im.alt}`} onClick={() => show(room, i)}>
                <Pic name={im.src} alt="" sizes="140px" />
              </button>
            ))}
          </div>
        </div>
        <div className="rooms-side">
          <div className="rooms-tabs" role="tablist" aria-label="Room types" aria-orientation="vertical" onKeyDown={onKey}>
            {rooms.map((x, i) => (
              <button key={x.id} type="button" ref={(n) => { tabs.current[i] = n; }} role="tab" id={`tab-${x.id}`} aria-controls={`room-${x.id}`}
                aria-selected={i === room} tabIndex={i === room ? 0 : -1} onClick={() => show(i, 0)}>
                <span>{x.name}</span><small>{x.size}</small>
              </button>
            ))}
          </div>
          <div className="rooms-panels">
          {rooms.map((x, i) => (
            <div key={x.id} className="rooms-panel" role="tabpanel" id={`room-${x.id}`} aria-labelledby={`tab-${x.id}`} hidden={i !== room}>
              <p className="rooms-fit">{x.size}, sleeps {x.sleeps}</p>
              <p>{x.text}</p>
              <ul>{x.amenities.map((a) => <li key={a}>{a}</li>)}</ul>
              <a className="btn btn-sun" href={`${BOOKING}?room_type_id[]=${x.bookId}&duration=1`} target="_blank" rel="noopener">Book {x.name}</a>
            </div>
          ))}
          </div>
        </div>
      </div>
    </section>
  );
}
