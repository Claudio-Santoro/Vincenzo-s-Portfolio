import { Immagine } from "./Immagine";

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
          <Immagine codice="io-224" alt="Vincenzo inquadra con una piccola macchina a pellicola tenuta in verticale" sizes="(min-width: 1024px) 48vw, 100vw" className="h-auto w-full" />
        </div>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-[1.58fr_0.667fr_0.667fr_1.58fr]">
          {[
            ["io-245", "Vincenzo si fotografa in uno specchio di una bancarella, accanto a un uomo in canottiera"],
            ["io-3869", "Vincenzo con la macchina fotografica riflesso nello specchio di un supermercato"],
            ["io-3870", "Vincenzo inquadra il proprio riflesso accanto al banco frigo"],
            ["io-214", "Vincenzo fa la linguaccia tra la folla"],
          ].map(([c, alt]) => (
            <Immagine key={c} codice={c} alt={alt} sizes="(min-width: 1024px) 35vw, 50vw" className={`h-auto w-full ${c === "io-245" || c === "io-214" ? "max-lg:col-span-2" : ""}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
