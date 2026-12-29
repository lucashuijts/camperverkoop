export const MERK = "Camperverkoop.nl";
export const SITE_URL = "https://camperverkoop.nl";
export const EMAIL = "info@camperverkoop.nl";
// Aanvragen komen via FormSubmit als mail binnen op dit adres. Na de activatie geeft
// FormSubmit een code die het mailadres vervangt. Vul die hier in tegen spam.
export const FORM_DOEL = "verkoopleads@gmail.com";
export const FORM_ADRES = `https://formsubmit.co/${FORM_DOEL}`;
export const FORM_AJAX = `https://formsubmit.co/ajax/${FORM_DOEL}`;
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
