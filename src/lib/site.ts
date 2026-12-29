export const MERK = "Camperverkoop.nl";
export const SITE_URL = "https://camperverkoop.nl";
export const EMAIL = "info@camperverkoop.nl";
// Formulieren gaan naar Netlify Forms. Netlify bewaart elke inzending en stuurt een mail
// naar het adres dat in Netlify bij de meldingen staat. De velden staan in public/formulieren.html.
export async function verstuurFormulier(naam: string, velden: Record<string, string>, fotos: File[] = []) {
  const data = new FormData();
  data.append("form-name", naam);
  for (const [k, w] of Object.entries(velden)) data.append(k, w);
  fotos.forEach((f, i) => data.append(`foto-${i + 1}`, f));
  const r = await fetch("/formulieren.html", { method: "POST", body: data });
  if (!r.ok) throw new Error(`Versturen mislukt (${r.status})`);
}
export const BEDRIJF = "Wilgenhuys B.V.";
export const KVK = "96829931";
export const ADRES = "Amstelveenseweg 108-3, 1075 XJ Amsterdam";
export const PROVINCIES = ["Drenthe", "Flevoland", "Friesland", "Gelderland", "Groningen", "Limburg", "Noord-Brabant", "Noord-Holland", "Overijssel", "Utrecht", "Zeeland", "Zuid-Holland"];

export type Vraag = { q: string; a: string };

export function kop(titel: string, omschrijving: string, pad: string, type = "website") {
  const url = SITE_URL + pad;
  return {
    meta: [
      { title: titel },
      { name: "description", content: omschrijving },
      { property: "og:title", content: titel },
      { property: "og:description", content: omschrijving },
      { property: "og:type", content: type },
      { property: "og:url", content: url },
      { property: "og:site_name", content: MERK },
      { property: "og:locale", content: "nl_NL" },
      { property: "og:image", content: `${SITE_URL}/og.png` },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export const faqGegevens = (faq: Vraag[]) => ({
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
export const kruimels = (delen: [string, string][]) => ({
  "@type": "BreadcrumbList",
  itemListElement: delen.map(([name, pad], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE_URL + pad })),
});
