import { wa } from "@/lib/data";
import BookingForm from "./BookingForm";

/** The gate after sunset, then booking. Each has its own band; together with the footer they fill one screen. */
export default function Closing() {
  return (
    <section className="closing" aria-labelledby="book-h">
      <picture className="closing-photo" data-gate>
        <source media="(max-width: 699px)" srcSet="/img/dusk.webp" width={1500} height={1300} />
        <img src="/img/dusk-wide.webp" alt="A Balinese split gate on the beach just after sunset" width={2400} height={640} loading="lazy" decoding="async" />
      </picture>
      <div className="wrap closing-in" id="book" tabIndex={-1}>
        <h2 id="book-h">Choose your nights</h2>
        <p><a className="closing-wa" href={wa("Hi, I'd like to get the best deal!")} target="_blank" rel="noopener">Rather talk to someone? <span>Ask for the best rate on WhatsApp</span></a></p>
        <BookingForm />
      </div>
    </section>
  );
}
