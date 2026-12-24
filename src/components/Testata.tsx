"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useNegozio } from "@/lib/negozio";

const voci = [
  { href: "/provino/", nome: "Provino" },
  { href: "/stampe/", nome: "Stampe" },
  { href: "/magliette/", nome: "Magliette" },
];

export function Testata() {
  const qui = usePathname();
  const { ordine } = useNegozio();
  const n = ordine.reduce((s, a) => s + a.quantita, 0);
  const voce = "group inline-flex min-h-12 items-center px-1 font-semibold";
  // La riga rossa sta sulla parola, non sul link: così non passa sotto il pallino.
  const riga = (href: string) => `decoration-matita decoration-[3px] underline-offset-[0.3em] group-hover:underline ${qui === href ? "underline" : ""}`;
  const link = (
    <>
      {voci.map((v) => (
        <Link key={v.href} href={v.href} className={voce} aria-current={qui === v.href ? "page" : undefined}><span className={riga(v.href)}>{v.nome}</span></Link>
      ))}
      <Link href="/#chi-sono" className={`${voce} max-sm:hidden`}><span className={riga("#")}>Chi sono</span></Link>
      <Link href="/ordine/" className={voce} aria-current={qui === "/ordine/" ? "page" : undefined}>
        <span className={riga("/ordine/")}>Ordine</span>
        {n > 0 && <span className="ml-1.5 inline-grid h-6 min-w-6 place-items-center rounded-full bg-matita px-1.5 text-sm text-white tabular-nums">{n}</span>}
      </Link>
    </>
  );
  return (
    <>
      <header className="pagina relative z-20 flex h-16 items-center justify-between bg-luce">
        <Link href="/" className={`${qui === "/" ? "invisible" : ""} inline-flex min-h-12 items-center font-titoli text-[1.7rem] leading-none font-extrabold uppercase hover:text-matita`}>Vincenzo Santoro</Link>
        <nav aria-label="Principale" className="hidden gap-7 sm:flex">{link}</nav>
        <Link href="/#chi-sono" className="inline-flex min-h-12 items-center px-1 font-semibold sm:hidden">Chi sono</Link>
      </header>
      {/* Sul telefono i link stanno in basso, a portata di pollice. */}
      <nav aria-label="Principale" className="fixed inset-x-0 bottom-0 z-30 flex justify-between bg-luce px-4 pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_0_#c3cbc8] sm:hidden">{link}</nav>
    </>
  );
}
