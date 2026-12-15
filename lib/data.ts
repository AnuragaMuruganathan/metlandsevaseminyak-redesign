export const BOOKING = "https://booking.metlandsevaseminyak.com/book/1336";
export const WHATSAPP = "https://wa.me/6281959169109";
export const wa = (text: string) => `${WHATSAPP}?text=${encodeURIComponent(text)}`;
export const MENU_URL = "https://drive.google.com/file/d/1c9ViuBLM-Jf5yvHjJFyn2SO0IIbw2iW7/view?usp=sharing";

export const nav = [
  { label: "Rooms", href: "#rooms" },
  { label: "Facilities", href: "#facilities" },
  { label: "Beach clubs", href: "#beach-clubs" },
  { label: "Balihome", href: "#balihome" },
  { label: "Offers", href: "#offers" },
  { label: "Reviews", href: "#reviews" },
  { label: "Location", href: "#location" },
];

export type Room = {
  id: string; name: string; size: string; sleeps: string; text: string;
  amenities: string[]; images: { src: string; alt: string }[]; bookId: number;
};

export const rooms: Room[] = [
  {
    id: "pool-view", name: "Deluxe Pool View", size: "32 sqm", sleeps: "2 adults", bookId: 5391,
    text: "Wake up to the pool. Choose a king-size bed or two singles, with a standing balcony right off the bedroom.",
    amenities: ["King or twin beds", "Balcony with pool view", "Air conditioning", "Free Wi-Fi", "Minibar", "Coffee and tea"],
    images: [
      { src: "deluxe-pool-view-3", alt: "Deluxe Pool View room with the sunset mural above a king-size bed" },
      { src: "deluxe-pool-view-1", alt: "View down to the hotel pool and the tiled roofs of Seminyak" },
      { src: "deluxe-pool-view-2", alt: "Bed, desk and window in the Deluxe Pool View room" },
      { src: "deluxe-pool-view-5", alt: "Bathroom with a backlit mirror and marble counter" },
    ],
  },
  {
    id: "deluxe", name: "Deluxe Room", size: "32 sqm", sleeps: "2 adults", bookId: 5388,
    text: "Our most affordable way to sleep under the mural: a king-size bed or two singles and a private standing balcony.",
    amenities: ["King or twin beds", "Private balcony", "Modern furnishings", "Premium linens", "Rainfall shower"],
    images: [
      { src: "deluxe-room-2", alt: "Two single beds beneath the sunset mural in the Deluxe Room" },
      { src: "deluxe-room-1", alt: "Deluxe Room with twin beds beside the balcony" },
      { src: "deluxe-room-3", alt: "Desk, television and twin beds in the Deluxe Room" },
    ],
  },
  {
    id: "executive", name: "Deluxe Executive", size: "35 sqm", sleeps: "2 adults", bookId: 5390,
    text: "A little more floor and a balcony over the city. Breakfast is included, with a king-size bed or two singles.",
    amenities: ["City view", "Breakfast included", "Business amenities", "Welcome amenities", "Private balcony"],
    images: [
      { src: "deluxe-executive-4", alt: "King-size bed beneath the mural of a split gate and pink sun" },
      { src: "deluxe-executive-2", alt: "Twin beds and two mural panels in the Deluxe Executive room" },
      { src: "deluxe-executive-3", alt: "Desk and window in the Deluxe Executive room" },
    ],
  },
  {
    id: "seva-suite", name: "Seva Suites", size: "45 sqm", sleeps: "2 to 3 adults", bookId: 5392,
    text: "A separate living room, a work desk and a carved wooden headboard. Good for a long stay or a working one.",
    amenities: ["Separate living area", "King-size bed", "Private balcony", "Work desk", "Breakfast included", "Premium amenities"],
    images: [
      { src: "seva-suites-3", alt: "King-size bed with carved wooden headboard in the Seva Suite" },
      { src: "seva-suites-2", alt: "Sofa and dining table in the Seva Suite living room" },
      { src: "seva-suites-1", alt: "Living area of the Seva Suite looking through to the bedroom" },
    ],
  },
  {
    id: "family-suite", name: "Family Suites", size: "55 sqm", sleeps: "4 adults, 2 children", bookId: 5393,
    text: "Two bedrooms and a shared living room, so the children can go to bed and you can stay up.",
    amenities: ["Two bedrooms", "Family living area", "Multiple balconies", "Kids amenities", "Extra bedding", "Family entertainment"],
    images: [
      { src: "family-suites-1", alt: "Main bedroom of the Family Suite with carved wall panel" },
      { src: "family-suites-2", alt: "Dining table and living room in the Family Suite" },
      { src: "family-suites-3", alt: "Family Suite living room with a view into the bedroom" },
    ],
  },
];

export const day = [
  {
    id: "pool", title: "Morning in the pool", img: "main-pool-1", alt: "Blue-tiled hotel pool between the balconies of Metland Seva Seminyak",
    text: "The pool is on the ground floor, a few steps from the lobby. Loungers, umbrellas and fresh towels are ready, and someone will bring drinks to you.",
    facts: ["Sun loungers and umbrellas", "Fresh towels", "Poolside service"], link: null,
  },
  {
    id: "manolia", title: "Lunch at Manolia", img: "manolia-restaurant-1", alt: "Open-air dining room at Manolia Restaurant under a slatted timber ceiling",
    text: "Indonesian cooking and international favourites in an open-air room. Breakfast, lunch and dinner, with curated wines and signature cocktails.",
    facts: ["Open all day", "Indoor and outdoor tables", "Private events"], link: { label: "Read the menu", href: MENU_URL },
  },
  {
    id: "nayan", title: "An afternoon at Nayan Spa", img: "nayan-spa-3", alt: "Hot stone treatment at Nayan Spa",
    text: "Balinese massage, hot stones, facials and foot baths, with oils, herbs and spices from local gardens. Tell the therapist what hurts and they will plan around it.",
    facts: ["Balinese massage", "Hot stone therapy", "Facials and foot baths"],
    link: { label: "Book a treatment on WhatsApp", href: wa("Hi, I'd like to book a spa experience at Metland Seva Seminyak") },
  },
  {
    id: "sky", title: "Sunset from the Sky Lounge", img: "sky-lounge-new-4", alt: "Rooftop plunge pool and white umbrellas at the Sky Lounge",
    text: "The roof has its own pool, a cocktail bar and a view all the way round, from the streets of Seminyak to the ocean. Come up before six for a good chair.",
    facts: ["360-degree view", "Cocktail bar", "Live ambient music"], link: null,
  },
];

export const extras = [
  { name: "Gym at the Sky Lounge", text: "Cardio and strength equipment behind floor-to-ceiling windows on the roof.", img: "gym-sky-lounge-3", alt: "Treadmill and bike overlooking the rooftop pool" },
  { name: "Beach Spot", text: "Our own loungers and umbrellas on Double Six Beach, with drinks brought to you.", img: "beach-spot-new-2", alt: "Two guests with fresh coconuts on the hotel's beach loungers" },
  { name: "Airport and tours", text: "Airport transfer from IDR 400,000, car with driver from IDR 500,000 a day, guided tours from IDR 600,000.", img: "transport-2", alt: "Hotel driver helping guests out of a Metland Seva car" },
  { name: "Meetings and events", text: "One room, set as boardroom, theatre or U-shape.", img: "meeting-room-u-shape", alt: "Meeting room with tables in a U-shape" },
];

export const clubs = [
  { name: "Café del Mar Bali", perk: "Free entry and 15% off", text: "Plus a free daybed in selected areas, when available. Infinity pool, DJs and a famous Seminyak sunset.", img: "cafe-del-mar-bali-dining-terrace", alt: "Garden tables and parasols beside the white arches of Café del Mar Bali" },
  { name: "Atlas Beach Club", perk: "Free entry and 15% off", text: "Covers the beach club and the night club. Book a VIP daybed and a bottle of wine is on them.", img: "atlas-beach-1", alt: "Long turquoise pool lined with daybeds at Atlas Beach Club" },
  { name: "FINNS Beach Club", perk: "Free entry", text: "Several pools on the Berawa beachfront, with DJs and a wide view of the sunset.", img: "finns-beach-2", alt: "FINNS Beach Club and the Berawa shoreline at sunset" },
  { name: "Luna Beach Club", perk: "Free entry and 10% off", text: "A pool on the cliff, bamboo architecture and a slower kind of music.", img: "luna-beach-club-bali-cliffside-pool", alt: "Cliffside pool above the ocean at Luna Beach Club" },
  { name: "CANNA Bali", perk: "Free entry and 10% off", text: "Seats without a minimum spend, straight on the beach.", img: "canna-bali-1", alt: "CANNA Bali's pool and umbrellas in front of the sea" },
  { name: "Waterbom Bali", perk: "15% off tickets", text: "Every slide, the lazy river and the gardens. Bring the children, or don't.", img: "waterbom-1", alt: "Rider on a blue wave slide at Waterbom Bali" },
  { name: "Devdan Show", perk: "30% off tickets", text: "Dance and acrobatics from across Indonesia in one evening, with a free souvenir.", img: "devdan-2", alt: "Dancers in gold headdresses on stage at the Devdan Show" },
];

export const balihome = [
  { title: "Dress for a ceremony", img: "balihome-costume-3", alt: "Two guests in full Balinese ceremonial dress", text: "Our team dresses you in traditional Balinese costume, down to the gold headpiece, and a photographer takes the pictures." },
  { title: "Fold a canang sari", img: "making-canang-3", alt: "Guest learning to make canang sari offerings beside the pool", text: "Learn to make the small flower offering set out across Bali every morning, and what each part of it means." },
  { title: "Learn the first steps", img: "balinese-dance", alt: "Guest practising Balinese dance hand positions with a teacher", text: "A local dancer teaches the basic movements. Hands and eyes do most of the talking." },
];

export const scores = [
  { site: "Google", score: "4.6", of: "5", href: "https://www.google.com/travel/search?q=metland%20seva%20seminyak" },
  { site: "Booking.com", score: "8.6", of: "10", href: "https://www.booking.com/" },
  { site: "Agoda", score: "8.5", of: "10", href: "https://www.agoda.com/search?q=Metland%20Seva%20Seminyak" },
  { site: "Tripadvisor", score: "4.1", of: "5", href: "https://www.tripadvisor.com/" },
  { site: "Expedia", score: "8.4", of: "10", href: "https://www.expedia.com/" },
  { site: "Traveloka", score: "8.4", of: "10", href: "https://www.traveloka.com/" },
  { site: "Trip.com", score: "9.2", of: "10", href: "https://www.trip.com/" },
];

export const quotes = [
  { name: "Lisa Bennett", site: "Booking.com", text: "My Home away from home. Absolutely everything. Same as always. You never disappoint. Your staff are amazing. Nothing is ever a problem and willing to help in any way. Love your food and cocktails also everything is so clean." },
  { name: "Peter Olah", site: "Google", text: "The team is warm, the rooms are comfortable, and the location near Double Six Beach is unbeatable." },
  { name: "Liam Fullam", site: "Google", text: "Could not ask for a better location, staff, food, service — everything was excellent. Highly recommend for a Seminyak stay." },
  { name: "Klarisa Salim", site: "Google", text: "Wonderful vacation stay. The pool area is relaxing and the staff went out of their way to make us feel at home." },
];

export const awards = [
  { src: "ota-award-2026-1", alt: "Tripadvisor Travelers' Choice 2026, Metland Seva Seminyak" },
  { src: "ota-award-2026-2", alt: "Tripadvisor Travelers' Choice Awards 2026, guests in the pool" },
  { src: "ota-award-2026-3", alt: "Tripadvisor Travelers' Choice Awards 2026, guest in Balinese dress" },
  { src: "ota-award-2", alt: "Tripadvisor Travelers' Choice award, rated excellent" },
  { src: "ota-award-4", alt: "Tripadvisor Travelers' Choice award, coastline artwork" },
  { src: "ota-award-6", alt: "Tripadvisor Travelers' Choice award, beach artwork" },
];
