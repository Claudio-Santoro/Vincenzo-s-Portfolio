import misure from "./foto-misure.json";

export type Serie = "processione" | "colore" | "altrove";

export type Foto = {
  codice: string;
  slug: string;
  titolo: string;
  alt: string;
  luogo?: string;
  serie: Serie;
  /** Solo foto senza persone riconoscibili, oppure con il consenso di chi è ritratto. */
  vendita?: boolean;
  /** Nome del file originale, per ritrovarlo quando arriva un ordine. */
  file: string;
  w: number;
  h: number;
  mini: string;
};

type Voce = Omit<Foto, "w" | "h" | "mini">;

// I titoli sono provvisori: descrivono solo quello che si vede.
// L'ordine qui è l'ordine sul provino: 36 pose, sei per striscia.
const voci: Voce[] = [
  { codice: "sant-agata", slug: "sant-agata-dall-alto", titolo: "Sant'Agata dall'alto", alt: "Decine di devoti in sacco bianco visti dall'alto, ai due lati di una strada in pietra lavica quasi vuota", luogo: "Catania", serie: "altrove", vendita: true, file: "imgsantagata1.jpg" },
  { codice: "518", slug: "garofani", titolo: "I garofani", alt: "Un devoto vestito di bianco porge garofani dall'alto del fercolo a decine di mani tese", luogo: "Catania", serie: "altrove", file: "img518.jpg" },
  { codice: "acitrezza", slug: "faraglione", titolo: "Il faraglione", alt: "Un faraglione scuro al centro del mare, con una piccola barca sulla destra", luogo: "Acitrezza", serie: "altrove", vendita: true, file: "imgacitrezza.jpg" },
  { codice: "785", slug: "carte-siciliane", titolo: "Carte siciliane", alt: "Mani di giocatori attorno a un tavolo di legno con quattro carte siciliane scoperte", serie: "altrove", vendita: true, file: "img785.jpg" },
  { codice: "vinili-1", slug: "mani-sui-vinili", titolo: "Mani sui vinili", alt: "Due mani sfogliano dischi in vinile dentro cassette di plastica", serie: "altrove", vendita: true, file: "imgvinili.jpg" },
  { codice: "vinili-2", slug: "senza-tempo", titolo: "Senza tempo", alt: "Un uomo con la sigaretta in bocca cerca tra i dischi di una bancarella", serie: "altrove", file: "imgVINILI2.jpg" },

  { codice: "179", slug: "la-banda-aspetta", titolo: "La banda aspetta", alt: "Un musicista in divisa guarda in camera, dietro di lui la banda con sassofoni e spartiti", serie: "processione", file: "img179.jpg" },
  { codice: "170", slug: "sotto-il-balcone", titolo: "Sotto il balcone", alt: "Un gruppo di statue della Passione passa davanti a due persone affacciate al balcone", serie: "processione", file: "img170 (1).jpg" },
  { codice: "175", slug: "il-basco", titolo: "Il basco", alt: "Un uomo con basco e occhiali tondi sorride, dietro di lui i portatori sotto il gruppo sacro", serie: "processione", file: "img175 (1).jpg" },
  { codice: "176", slug: "i-portatori", titolo: "I portatori", alt: "Quattro portatori in abito scuro, appoggiati alla stanga, guardano in direzioni diverse", serie: "processione", file: "img176 (1).jpg" },
  { codice: "178", slug: "dentro-la-lanterna", titolo: "Dentro la lanterna", alt: "Il volto di un uomo visto attraverso i vetri di una lanterna con due candele accese", serie: "processione", file: "img178 (1).jpg" },
  { codice: "184", slug: "le-mantelle", titolo: "Le mantelle", alt: "Una lunga fila di ragazze in mantella nera vista di spalle, una sola si volta", serie: "processione", file: "img184 (1).jpg" },

  { codice: "202", slug: "le-lanterne", titolo: "Le lanterne", alt: "Tre uomini con il basco reggono grandi lanterne in metallo lavorato", serie: "processione", file: "img202.jpg" },
  { codice: "226", slug: "la-stanga", titolo: "La stanga", alt: "Mani di portatori appoggiate alla stanga rivestita di stoffa", serie: "processione", file: "img226.jpg" },
  { codice: "206", slug: "scalzo", titolo: "Scalzo", alt: "I piedi nudi di un uomo in pantaloni neri sulla strada, tra due ceri", serie: "processione", vendita: true, file: "img206.jpg" },
  { codice: "222", slug: "sotto-il-peso", titolo: "Sotto il peso", alt: "Un portatore con il volto coperto dalla stanga, circondato da braccia tese", serie: "processione", file: "img222 (1).jpg" },
  { codice: "221", slug: "teste-e-mani", titolo: "Teste e mani", alt: "Portatori stretti l'uno all'altro, le mani sulle spalle e il volto nascosto", serie: "processione", file: "img221 (1).jpg" },
  { codice: "220", slug: "il-crocifisso", titolo: "Il crocifisso", alt: "La statua del Cristo in croce con la corona di spine, accanto un soldato romano di spalle", serie: "processione", vendita: true, file: "img220.jpg" },

  { codice: "228", slug: "una-pausa", titolo: "Una pausa", alt: "Un portatore con lo sguardo basso, il pugno di un altro uomo appoggiato alla sua testa", serie: "processione", file: "img228.jpg" },
  { codice: "230", slug: "portatore-di-lanterna", titolo: "Il portatore di lanterna", alt: "Un uomo anziano con il basco accanto a una grande lanterna di metallo e vetro", serie: "processione", file: "img230.jpg" },
  { codice: "237", slug: "affacciati", titolo: "Affacciati", alt: "Tre persone affacciate a un balcone coperto da un drappo", serie: "processione", file: "img237 (1).jpg" },
  { codice: "305", slug: "la-lancia", titolo: "La lancia", alt: "Il gruppo della crocifissione visto dal basso, con il soldato e la lancia sotto un balcone affollato", serie: "processione", file: "img305.jpg" },
  { codice: "196", slug: "la-squadra", titolo: "La squadra", alt: "I portatori posano abbracciati davanti al gruppo sacro mentre qualcuno li fotografa", serie: "processione", file: "img196.jpg" },
  { codice: "218", slug: "lo-sguardo", titolo: "Lo sguardo", alt: "Un uomo anziano in giacca e cravatta guarda di lato, dietro di lui fiori e una luce ad anello", serie: "processione", file: "img218.jpg" },

  { codice: "315", slug: "tra-i-balconi", titolo: "Tra i balconi", alt: "I portatori avanzano in una strada stretta, sopra di loro il Cristo tra i balconi", serie: "processione", file: "img315 (1).jpg" },
  { codice: "310", slug: "uomo-in-testa", titolo: "L'uomo in testa", alt: "In bianco e nero, un uomo anziano in abito scuro guida i portatori", serie: "processione", file: "img310.jpg" },
  { codice: "340", slug: "uomo-in-testa-a-colori", titolo: "L'uomo in testa, a colori", alt: "A colori, un uomo anziano con la cravatta rossa guarda in camera davanti ai fiori bianchi", serie: "colore", file: "img340.jpg" },
  { codice: "339", slug: "la-spalla", titolo: "La spalla", alt: "Un portatore con la stanga sulla spalla, sotto una fila di fiori bianchi", serie: "colore", file: "img339.jpg" },
  { codice: "338", slug: "in-movimento", titolo: "In movimento", alt: "Una fila di portatori in abito scuro, mossi, sotto i fiori bianchi", serie: "colore", file: "img338.jpg" },
  { codice: "336", slug: "la-grancassa", titolo: "La grancassa", alt: "Musicisti in giacca turchese con una grancassa davanti a un muro di tufo", serie: "colore", file: "img336.jpg" },

  { codice: "355", slug: "giacca-turchese", titolo: "La giacca turchese", alt: "Un giovane musicista in giacca turchese e cravatta gialla davanti a un palazzo chiaro", serie: "colore", file: "img355.jpg" },
  { codice: "357", slug: "lanterne-al-porto", titolo: "Lanterne al porto", alt: "Uomini con il basco tengono lanterne dorate, dietro di loro le gru del porto", serie: "colore", file: "img357.jpg" },
  { codice: "nave-1", slug: "il-relitto", titolo: "Il relitto", alt: "La prua arrugginita di una nave arenata, coperta di graffiti, sulla riva del mare", luogo: "Grecia", serie: "altrove", vendita: true, file: "000013180038.jpg" },
  { codice: "nave-2", slug: "dentro-il-relitto", titolo: "Dentro il relitto", alt: "Il mare visto da un foro nella lamiera arrugginita di una nave", luogo: "Grecia", serie: "altrove", vendita: true, file: "imgGrecianave.jpg" },
  { codice: "505", slug: "sugli-scogli", titolo: "Sugli scogli", alt: "Una donna con lo zaino e tre bambini, di spalle, salgono su blocchi di pietra contro il cielo", serie: "altrove", vendita: true, file: "img505.jpg" },
  { codice: "mucca", slug: "la-mucca", titolo: "La mucca", alt: "Una mucca rossa sdraiata nel prato guarda dritta in camera", serie: "altrove", vendita: true, file: "imgmucca.jpg" },
];

type Misura = { w: number; h: number; mini: string };
const tabella = misure as Record<string, Misura>;

export const foto: Foto[] = voci.map((v) => ({ ...v, ...tabella[v.codice] }));
export const fotoInVendita = foto.filter((f) => f.vendita);

const perCodice = new Map(foto.map((f) => [f.codice, f]));
export function trova(codice: string): Foto {
  const f = perCodice.get(codice);
  if (!f) throw new Error(`Foto sconosciuta: ${codice}`);
  return f;
}
export const esiste = (codice: string | null | undefined): codice is string => !!codice && perCodice.has(codice);
export const misura = (codice: string) => tabella[codice];
