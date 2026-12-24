import Link from "next/link";
import { contatti } from "@/data/catalogo";

export function Fondo() {
  return (
    <footer className="pagina bg-pellicola pt-16 pb-28 text-luce sm:pt-24 sm:pb-12">
      <p className="max-w-[24ch] text-2xl leading-snug sm:text-3xl">Per un ordine, una domanda o una foto da fare, scrivimi.</p>
      <a href={`mailto:${contatti.email}`} className="mt-3 block w-fit py-2 max-w-full font-titoli text-[clamp(2.1rem,8.4vw,8.4rem)] leading-[1.05] font-extrabold tracking-tight wrap-anywhere underline decoration-transparent decoration-[0.05em] underline-offset-[0.12em] transition-colors hover:decoration-matita">
        {contatti.email}
      </a>
      <div className="mt-14 flex flex-wrap gap-x-8 gap-y-1">
        {[["/provino/", "Provino"], ["/stampe/", "Stampe"], ["/magliette/", "Magliette"], ["/#chi-sono", "Chi sono"], ["/ordine/", "Ordine"]].map(([h, n]) => (
          <Link key={h} href={h} className="inline-flex min-h-12 items-center rimando">{n}</Link>
        ))}
        {contatti.instagram && <a href={contatti.instagram} className="inline-flex min-h-12 items-center rimando">Instagram</a>}
      </div>
    </footer>
  );
}
