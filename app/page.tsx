import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Rooms from "@/components/Rooms";
import Day from "@/components/Day";
import Clubs from "@/components/Clubs";
import Closing from "@/components/Closing";
import Footer from "@/components/Footer";
import Motion from "@/components/Motion";
import Pic from "@/components/Pic";
import { awards, balihome, BOOKING, quotes, scores, wa } from "@/lib/data";

export default function Page() {
  return (
    <>
      <a className="skip" href="#rooms">Skip to rooms</a>
      <Header />
      <main>
        <Hero />
        <Rooms />
        <Day />
        <Clubs />

        <section className="balihome" id="balihome" tabIndex={-1} aria-labelledby="bali-h" data-gate-scrub>
          <div className="wrap">
            <div className="bali-head" data-rise>
              <h2 id="bali-h">Make something Balinese</h2>
              <p>Balihome is the hotel&rsquo;s own programme of small classes in the dances, the dress and the daily offerings of the island.</p>
              <a className="btn btn-white" href={wa("Hi, I'd like to join a Balihome class at Metland Seva Seminyak")} target="_blank" rel="noopener">Ask about class times</a>
            </div>
            <div className="bali-rail">
            {balihome.map((b, i) => (
              <article className={`bali-item bali-${i}`} key={b.title}>
                <div className="bali-img"><div data-drift="4"><Pic name={b.img} alt={b.alt} sizes="(min-width: 900px) 45vw, 92vw" /></div></div>
                <div data-rise><h3>{b.title}</h3><p>{b.text}</p></div>
              </article>
            ))}
            </div>
          </div>
        </section>

        <section className="offers" id="offers" tabIndex={-1} aria-labelledby="offers-h">
          <div className="wrap">
            <div className="offers-head" data-rise>
              <h2 id="offers-h">Book here, get more</h2>
              <p>These come with bookings made on the hotel&rsquo;s own website. Terms apply, subject to availability.</p>
            </div>
            <div className="offers-grid">
              <article className="offer offer-beer">
                <div className="offer-img"><Pic name="sky-lounge-new-2" alt="Loungers and white umbrellas round the rooftop pool in late light" sizes="(min-width: 900px) 40vw, 92vw" /></div>
                <div><h3>Two beers a day, every day</h3>
                <p>Book any room directly and two beers are on us each day of your stay, or soft drinks if you prefer. No minimum nights.</p>
                <a className="btn btn-ink" href={BOOKING} target="_blank" rel="noopener">Book with beers</a></div>
              </article>
              <article className="offer offer-car">
                <div className="offer-img"><Pic name="transport-2" alt="Hotel driver opening the car door for two guests" sizes="(min-width: 900px) 25vw, 92vw" /></div>
                <div>
                  <h3>Stay seven nights, skip the taxi</h3>
                  <p>One free airport transfer, in or out, plus 15% off at Nayan Spa and 10% off food and drinks. Reserve the car in advance.</p>
                  <a className="btn btn-ink" href={BOOKING} target="_blank" rel="noopener">Book a week</a>
                </div>
              </article>
              <article className="offer offer-xmas">
                <h3>A present under the palm</h3>
                <p>Stay between 1 and 25 December 2026 and get a Christmas gift. In the same weeks, anything you order at Manolia on the rooftop comes with a Mini Bricks set, with no minimum spend.</p>
                <a className="btn btn-white" href={BOOKING} target="_blank" rel="noopener">Book Christmas</a>
              </article>
            </div>
          </div>
        </section>

        <section className="reviews" id="reviews" tabIndex={-1} aria-labelledby="rev-h">
          <div className="wrap reviews-grid">
            <div className="reviews-score" data-rise>
              <h2 id="rev-h">From 21,015 guest reviews</h2>
              <p className="reviews-big">4.6<span> out of 5</span></p>
              <ul className="scores">
                {scores.map((s) => <li key={s.site}><a href={s.href} target="_blank" rel="noopener"><span>{s.site}</span><strong>{s.score}<small>/{s.of}</small></strong></a></li>)}
              </ul>
            </div>
            <div className="quotes">
              {quotes.map((q) => (
                <figure key={q.name} data-rise>
                  <blockquote>&ldquo;{q.text}&rdquo;</blockquote>
                  <figcaption>{q.name}, on {q.site}</figcaption>
                </figure>
              ))}
            </div>
            <ul className="awards" aria-label="Awards">
              {awards.map((a) => <li key={a.src}><Pic name={a.src} alt={a.alt} /></li>)}
            </ul>
          </div>
        </section>

        <section className="location" id="location" tabIndex={-1} aria-labelledby="loc-h">
          <div className="location-photo">
            <div data-gate><div data-drift="4"><Pic name="beach-spot-new-3" alt="Couple walking on Double Six Beach at golden hour" sizes="40vw" /></div></div>
            <div data-gate><div data-drift="4"><Pic name="manolia-restaurant-4" alt="View over the roofs of Seminyak from a table at Manolia Restaurant" sizes="60vw" /></div></div>
          </div>
          <div className="wrap location-grid">
            <div data-rise>
              <h2 id="loc-h">Gang Raja No.&nbsp;1, off Double&nbsp;Six</h2>
              <p>A quiet lane off Jalan Arjuna, with the beach, the shops and the restaurants of Seminyak all within a walk.</p>
              <address>Jl. Arjuna (Double Six) Gang Raja No. 1,<br />Seminyak, Kuta, Badung, Bali 80361, Indonesia</address>
              <a className="btn btn-teal" href="https://www.google.com/maps/dir/?api=1&destination=Metland+Seva+Seminyak" target="_blank" rel="noopener">Get directions</a>
            </div>
            <dl className="facts" data-rise>
              <div><dt>To the beach</dt><dd>5 minutes on foot</dd></div>
              <div><dt>From the airport</dt><dd>20 minutes by car</dd></div>
              <div><dt>Check in</dt><dd>From 14:00</dd></div>
              <div><dt>Check out</dt><dd>Until 12:00</dd></div>
              <div><dt>Reception</dt><dd>Open 24 hours</dd></div>
              <div><dt>Parking</dt><dd>Free, with valet</dd></div>
            </dl>
            <div className="map"><iframe title="Map showing Metland Seva Seminyak" src="https://maps.google.com/maps?q=Metland+Seva+Seminyak&ll=-8.6965343,115.1663954&z=16&output=embed" loading="lazy" referrerPolicy="no-referrer-when-downgrade" /></div>
          </div>
        </section>

        <Closing />
      </main>

      <Footer />
      <Motion />
    </>
  );
}
