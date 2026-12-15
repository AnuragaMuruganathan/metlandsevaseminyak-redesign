import type { Metadata, Viewport } from "next";
import { Figtree, Outfit } from "next/font/google";
import "./globals.css";

// Both families are already used by metlandsevaseminyak.com
const display = Outfit({ subsets: ["latin"], variable: "--display", display: "swap" });
const text = Figtree({ subsets: ["latin"], variable: "--text", display: "swap" });

const description = "Best value hotel in Seminyak, five minutes on foot from Double Six Beach. Rooftop Sky Lounge, two pools, Nayan Spa and extra benefits when you book direct.";

// Share pictures load from wherever the site is deployed; the canonical address stays the hotel's own domain.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "https://metlandsevaseminyak.com"),
  title: "Metland Seva Seminyak | Hotel near Double Six Beach, Bali",
  description,
  alternates: { canonical: "https://metlandsevaseminyak.com" },
  openGraph: { title: "Metland Seva Seminyak", description, type: "website", url: "/", images: ["/img/sky-lounge-new-4.webp"], siteName: "Metland Seva Seminyak" },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { themeColor: "#f1f8f5", width: "device-width", initialScale: 1 };

const ld = {
  "@context": "https://schema.org", "@type": "Hotel", name: "Metland Seva Seminyak", url: "https://metlandsevaseminyak.com",
  telephone: "+62-361-730733", email: "info@metlandsevaseminyak.com", checkinTime: "14:00", checkoutTime: "12:00",
  address: { "@type": "PostalAddress", streetAddress: "Jl. Arjuna (Double Six) Gang Raja No. 1", addressLocality: "Seminyak", addressRegion: "Bali", postalCode: "80361", addressCountry: "ID" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        {children}
      </body>
    </html>
  );
}
