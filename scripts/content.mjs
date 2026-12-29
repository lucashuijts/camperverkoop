// Draait voor elke build. Zet de markdown-bestanden om naar losse JSON-bestanden,
// en maakt de sitemap, llms.txt en de lijst met te bouwen pagina's.
import { readdirSync, readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { marked } from "marked";

const SITE = "https://camperverkoop.nl";
const root = new URL("../", import.meta.url);
// Het mailadres staat op één plek, in src/lib/site.ts. In de teksten staat {{EMAIL}}.
const EMAIL = readFileSync(new URL("src/lib/site.ts", root), "utf8").match(/EMAIL = "([^"]+)"/)[1];
const uit = new URL("src/generated/", root);
rmSync(uit, { recursive: true, force: true });

function lees(map, verplicht) {
  const dir = new URL(`src/content/${map}/`, root);
  mkdirSync(new URL(`${map}/`, uit), { recursive: true });
  const lijst = [];
  for (const f of readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
    const slug = f.slice(0, -3);
    const m = readFileSync(new URL(f, dir), "utf8").replaceAll("{{EMAIL}}", EMAIL).match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
    if (!m) throw new Error(`${map}/${f} mist de kop tussen ---`);
    const meta = {};
    for (const regel of m[1].split(/\r?\n/)) {
      const i = regel.indexOf(":");
      if (i > 0) meta[regel.slice(0, i).trim()] = regel.slice(i + 1).trim();
    }
    for (const k of verplicht) if (!meta[k]) throw new Error(`${map}/${f} mist "${k}"`);
    const body = m[2].trim();
    if (/[\u2013\u2014]/.test(m[0])) throw new Error(`${map}/${f} bevat een lange streep`);
    // Veelgestelde vragen uit de tekst halen voor Google.
    const faq = [];
    const deel = body.split(/^## Veelgestelde vragen\s*$/m)[1]?.split(/^## /m)[0] ?? "";
    for (const blok of deel.split(/^### /m).slice(1)) {
      const [q, ...rest] = blok.split(/\r?\n/);
      const a = rest.join(" ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\s+/g, " ").trim();
      if (q && a) faq.push({ q: q.trim(), a });
    }
    const minuten = Math.max(2, Math.round(body.split(/\s+/).length / 200));
    const html = marked.parse(body).replace(/<table>/g, '<div class="tabel"><table>').replace(/<\/table>/g, "</table></div>");
    writeFileSync(new URL(`${map}/${slug}.json`, uit), JSON.stringify({ ...meta, slug, minuten, html, faq }));
    lijst.push({ slug, minuten, ...meta });
  }
  return lijst;
}

const paginas = lees("paginas", ["titel", "googletitel", "omschrijving", "intro", "groep"]);
const blogs = lees("blog", ["titel", "omschrijving", "datum", "onderwerp"])
  .sort((a, b) => b.datum.localeCompare(a.datum) || a.slug.localeCompare(b.slug));
const kort = (p) => ({ slug: p.slug, titel: p.titel, menu: p.menu ?? p.titel, groep: p.groep });
writeFileSync(new URL("paginas.json", uit), JSON.stringify(paginas.map(kort)));
writeFileSync(new URL("blogs.json", uit), JSON.stringify(blogs));

const inGoogle = [
  { pad: "/" },
  ...paginas.map((p) => ({ pad: `/${p.slug}` })),
  { pad: "/blog", datum: blogs[0]?.datum },
  ...blogs.map((b) => ({ pad: `/blog/${b.slug}`, datum: b.datum })),
];
writeFileSync(new URL("paden.json", uit), JSON.stringify([...inGoogle.map((p) => p.pad), "/404"]));
writeFileSync(new URL("public/sitemap.xml", root), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${inGoogle.map((p) => `  <url><loc>${SITE}${p.pad}</loc>${p.datum ? `<lastmod>${p.datum}</lastmod>` : ""}</url>`).join("\n")}
</urlset>
`);
const regels = (l) => l.map((p) => `- [${p.titel}](${SITE}/${p.slug}): ${p.omschrijving}`).join("\n");
const g = (naam) => paginas.filter((p) => p.groep === naam);
writeFileSync(new URL("public/llms.txt", root), `# Camperverkoop.nl

> Camperverkoop.nl helpt particulieren in Nederland hun camper of caravan te verkopen aan een erkend bedrijf. De verkoper vult één keer een formulier in. Camperverkoop.nl stuurt de aanvraag naar maximaal drie camper- of caravanbedrijven. De verkoper betaalt niets. Camperverkoop.nl koopt zelf geen voertuigen en is een dienst van Wilgenhuys B.V. in Amsterdam.

## Verkopen
- [Camper verkopen](${SITE}/): startpagina met het aanvraagformulier
${regels(g("dienst"))}

## Types en merken
${regels([...g("type"), ...g("merk")])}

## Informatie
${regels(g("info"))}

## Artikelen
${blogs.map((b) => `- [${b.titel}](${SITE}/blog/${b.slug}): ${b.omschrijving}`).join("\n")}
`);
console.log(`${paginas.length} pagina's, ${blogs.length} artikelen, sitemap met ${inGoogle.length} adressen`);
