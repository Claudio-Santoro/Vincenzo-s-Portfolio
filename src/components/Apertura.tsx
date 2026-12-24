import Link from "next/link";
import { trova } from "@/data/foto";
import { Striscia } from "./Striscia";
import { Tavolo } from "./Tavolo";

const sopra = ["acitrezza", "176", "sant-agata", "336", "206", "785", "nave-1", "228"].map(trova);
const sotto = ["mucca", "184", "vinili-1", "505", "220", "355", "518", "nave-2"].map(trova);

export function Apertura() {
  return (
    <Tavolo className="accendi flex h-[calc(100svh-4rem)] min-h-[34rem] flex-col justify-between gap-[2.2svh] overflow-clip pt-1 pb-0 [--u:min(calc((100svh-27.5rem)/62),1.35vh)] max-sm:pb-14 sm:[--u:min(calc((100svh-7rem-15vw)/72),1.15vh)]" riposo={{ codice: "sant-agata", x: 0.5, y: 0.5 }} riposoStretto={{ codice: "acitrezza", x: 0.38, y: 0.52 }}>
      <Striscia foto={sopra} verso={-1} larghezza={380} nome="nastro-a" />
      <div className="pagina">
        <h1 className="text-[29vw] leading-[0.8] uppercase sm:text-[15.35vw] sm:whitespace-nowrap">Vincenzo Santoro</h1>
        <div className="mt-[1.8svh] flex flex-wrap items-center justify-between gap-x-10 gap-y-3" data-senza-lente>
          <p className="max-w-[44ch] text-lg leading-snug sm:text-xl">Fotografo su pellicola, in Sicilia. Alcune foto puoi averle in stampa o su una maglietta.</p>
          <Link href="/provino/" className="tasto max-sm:w-full">Apri il provino</Link>
        </div>
      </div>
      <Striscia foto={sotto} verso={1} larghezza={380} nome="nastro-b" />
    </Tavolo>
  );
}
