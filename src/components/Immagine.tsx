import { misura } from "@/data/foto";

const LATI = [480, 960, 1800];

type Props = { codice: string; alt: string; sizes: string; subito?: boolean; className?: string; style?: React.CSSProperties };

export function Immagine({ codice, alt, sizes, subito, className, style }: Props) {
  const { w, h, mini } = misura(codice);
  const largo = (lato: number) => Math.round(w >= h ? lato : (lato * w) / h);
  const serie = (est: string, lati: number[]) => lati.map((l) => `/foto/${codice}-${l}.${est} ${largo(l)}w`).join(", ");
  return (
    <picture style={{ display: "contents" }}>
      <source type="image/avif" srcSet={serie("avif", LATI)} sizes={sizes} />
      <img
        src={`/foto/${codice}-960.webp`} srcSet={serie("webp", LATI.slice(1))} sizes={sizes}
        width={w} height={h} alt={alt} loading={subito ? "eager" : "lazy"} 
        decoding="async" draggable={false} className={className}
        style={{ backgroundImage: `url(${mini})`, backgroundSize: "cover", ...style }}
      />
    </picture>
  );
}
