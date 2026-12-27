// Kenteken netjes schrijven en gegevens ophalen uit de openbare gegevens van de RDW.
export const schoon = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);

export function metStreepjes(s: string) {
  return (schoon(s).match(/[A-Z]+|\d+/g) ?? [])
    .flatMap((d) => (d.length === 4 ? [d.slice(0, 2), d.slice(2)] : [d]))
    .join("-");
}

export type RdwGegevens = { merk: string; bouwjaar: string; soort: "Camper" | "Caravan" | null };

const net = (s: string) => s.toLowerCase().replace(/(^|[\s-])\p{L}/gu, (c) => c.toUpperCase());

export async function zoekKenteken(kenteken: string, signal: AbortSignal): Promise<RdwGegevens | null> {
  const res = await fetch(`https://opendata.rdw.nl/resource/m9d7-ebf2.json?kenteken=${schoon(kenteken)}`, { signal });
  if (!res.ok) throw new Error("RDW niet bereikbaar");
  const [v] = (await res.json()) as Record<string, string | undefined>[];
  if (!v) return null;
  const merk = net(v.merk ?? "");
  let model = v.handelsbenaming ?? "";
  if (model.toUpperCase().startsWith((v.merk ?? "").toUpperCase())) model = model.slice((v.merk ?? "").length).trim();
  if (/niet geregistreerd|^-+$/i.test(model)) model = "";
  const inrichting = (v.inrichting ?? "").toLowerCase();
  return {
    merk: [merk, model].filter(Boolean).join(" "),
    bouwjaar: (v.datum_eerste_toelating ?? "").slice(0, 4),
    soort: inrichting.includes("kampeer") ? "Camper" : inrichting.includes("caravan") ? "Caravan" : null,
  };
}
