import sizes from "./image-sizes.json";

type Props = { name: string; alt: string; sizes?: string; eager?: boolean; className?: string; faded?: boolean };
const dims = sizes as unknown as Record<string, [number, number]>;

/** Local, pre-sized WebP with intrinsic dimensions, so nothing shifts while loading. */
export default function Pic({ name, alt, sizes: s = "100vw", eager, className, faded }: Props) {
  const [w, h] = dims[name];
  const hasSmall = !name.startsWith("ota-") && name !== "logo";
  const sw = Math.min(w, w > 1200 ? 900 : 640);
  return (
    <img
      className={className} style={faded ? { opacity: 0 } : undefined} src={`/img/${name}.webp`} alt={alt} width={w} height={h} sizes={hasSmall ? s : undefined}
      srcSet={hasSmall ? `/img/${name}-s.webp ${sw}w, /img/${name}.webp ${w}w` : undefined}
      loading={eager ? "eager" : "lazy"} decoding="async" fetchPriority={eager ? "high" : undefined}
    />
  );
}
