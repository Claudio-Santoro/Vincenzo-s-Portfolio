import { Immagine } from "./Immagine";

const RITRATTI = [
  { codice: "io-224", alt: "Vincenzo inquadra con una piccola macchina a pellicola tenuta in verticale" },
  { codice: "io-245", alt: "Vincenzo si fotografa in uno specchio di una bancarella, accanto a un uomo in canottiera" },
  { codice: "io-3869", alt: "Vincenzo con la macchina fotografica riflesso nello specchio di un supermercato" },
  { codice: "io-3870", alt: "Vincenzo inquadra il proprio riflesso accanto al banco frigo" },
  { codice: "io-214", alt: "Vincenzo fa la linguaccia tra la folla" },
];

export function ChiSono() {
  return (
    <section id="chi-sono" aria-labelledby="chi-sono-titolo" className="scroll-mt-4 bg-pellicola text-luce">
      <Immagine codice="io-219" alt="Vincenzo Santoro inginocchiato tra la folla, con l'occhio nel mirino di una macchina a pellicola" sizes="100vw" className="h-[min(92svh,62vw)] w-full object-cover object-[60%_35%] max-sm:h-[72vw]" />
      <div className="pagina py-14 sm:py-20">
        <h2 id="chi-sono-titolo" className="titolo">Chi sono</h2>
        {/* TESTO PROVVISORIO: da confermare o riscrivere con Vincenzo. */}
        <div className="mt-6 grid gap-x-14 gap-y-10 lg:grid-cols-[1fr_1fr]">
          <div className="max-w-[34ch] space-y-5 text-2xl leading-snug sm:text-[1.75rem]">
            <p>Sono Vincenzo Santoro. Fotografo la gente per strada, alle feste e nei mercati, quasi sempre su pellicola.</p>
            <p>Polvere e graffi sulle scansioni sono quelli del negativo.</p>
          </div>
          <Immagine {...RITRATTI[0]} sizes="48vw" className="hidden h-auto w-full lg:block" />
        </div>
        {/* Sul telefono i ritratti si scorrono di lato, su computer stanno in fila. */}
        <div className="mt-8 flex snap-x gap-2.5 overflow-x-auto max-lg:-mx-[var(--lato)] max-lg:scroll-px-[var(--lato)] max-lg:px-[var(--lato)] max-lg:pb-3 lg:mt-6 lg:grid lg:grid-cols-[1.58fr_0.667fr_0.667fr_1.58fr] lg:gap-6" tabIndex={0} role="group" aria-label="Altri ritratti di Vincenzo">
          {RITRATTI.map((r, i) => (
            <Immagine key={r.codice} {...r} sizes="(min-width: 1024px) 35vw, 90vw" className={`h-[38svh] max-h-[22rem] w-auto max-w-none snap-start lg:h-auto lg:max-h-none lg:w-full ${i ? "" : "lg:hidden"}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
