// Sunset at Double Six Beach (NOAA approximation, accurate to about a minute).
const LAT = -8.6965, LNG = 115.1664, TZ = 8;
const rad = Math.PI / 180;

export function sunsetMinutes(now = new Date()) {
  const bali = new Date(now.getTime() + TZ * 3600e3);
  const start = Date.UTC(bali.getUTCFullYear(), 0, 0);
  const doy = Math.floor((bali.getTime() - start) / 864e5);
  const g = ((2 * Math.PI) / 365) * (doy - 1 + 0.75);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const ha = Math.acos(Math.cos(90.833 * rad) / (Math.cos(LAT * rad) * Math.cos(dec)) - Math.tan(LAT * rad) * Math.tan(dec)) / rad;
  return Math.round(720 - 4 * (LNG - ha) - eq + TZ * 60);
}

export const clock = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
