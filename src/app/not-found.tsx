import Link from "next/link";

export default function NonTrovata() {
  return (
    <div className="pagina grid min-h-[70svh] content-center gap-6">
      <h1 className="titolo">Questa posa<br />non c&apos;è</h1>
      <p className="text-xl">L&apos;indirizzo non corrisponde a nessuna pagina.</p>
      <Link href="/provino/" className="tasto w-fit">Apri il provino</Link>
    </div>
  );
}
