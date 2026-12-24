import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Azioni } from "@/components/Azioni";
import { Immagine } from "@/components/Immagine";
import { foto } from "@/data/foto";

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => foto.map((f) => ({ slug: f.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const v = foto.find((x) => x.slug === slug);
  if (!v) return {};
  return {
    title: v.luogo ? `${v.titolo}, ${v.luogo}` : v.titolo,
    description: `${v.alt}. Fotografia di Vincenzo Santoro.`,
    alternates: { canonical: `/foto/${v.slug}/` },
    openGraph: { images: [{ url: `/foto/${v.codice}-og.jpg`, width: 1200, height: 630, alt: v.alt }] },
  };
}

export default async function Pagina({ params }: Props) {
  const { slug } = await params;
  const i = foto.findIndex((x) => x.slug === slug);
  if (i < 0) notFound();
  const f = foto[i];
  const prima = foto[(i + foto.length - 1) % foto.length];
  const dopo = foto[(i + 1) % foto.length];
  return (
    <article className="flex min-h-[calc(100svh-4rem)] flex-col bg-pellicola text-luce">
      <div className="grid flex-1 place-items-center py-4 sm:p-6">
        <Immagine codice={f.codice} alt={f.alt} subito sizes="100vw" className="h-auto w-auto max-w-full max-h-[calc(100svh-14rem)]" />
      </div>
      <div className="pagina flex flex-wrap items-center justify-between gap-x-8 gap-y-4 pb-6">
        <h1 className="text-4xl sm:text-5xl">{f.titolo}{f.luogo && <span className="ml-3 font-sans text-lg font-normal tracking-normal opacity-75">{f.luogo}</span>}</h1>
        <Azioni foto={f} />
      </div>
      <nav aria-label="Altre foto" className="pagina flex justify-between gap-4 border-t border-white/20 py-2">
        <Link href={`/foto/${prima.slug}/`} className="inline-flex min-h-12 items-center rimando">{prima.titolo}</Link>
        <Link href={`/foto/${dopo.slug}/`} className="inline-flex min-h-12 items-center text-right rimando">{dopo.titolo}</Link>
      </nav>
    </article>
  );
}
