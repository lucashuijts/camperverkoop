// Controleert de gebouwde site. Stopt de build als er iets stuk is.
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative } from "node:path";
const UIT = "dist/client";
const alle = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? alle(p) : [p]; });
const fout = [], titels = new Map();
const paginas = alle(UIT).filter((f) => f.endsWith(".html") && !f.endsWith("formulieren.html"));
for (const f of paginas) {
  const h = readFileSync(f, "utf8"), naam = "/" + relative(UIT, f);
  const titel = h.match(/<title>(.*?)<\/title>/)?.[1] ?? "", oms = h.match(/name="description" content="(.*?)"/)?.[1] ?? "";
  if (!titel) fout.push(`${naam}: geen titel`);
  if (titels.has(titel)) fout.push(`${naam}: zelfde titel als ${titels.get(titel)}`);
  titels.set(titel, naam);
  if ((h.match(/<h1/g) ?? []).length !== 1) fout.push(`${naam}: niet precies één h1`);
  if (naam !== "/404.html") {
    if (!oms) fout.push(`${naam}: geen omschrijving`);
    if (oms.length > 165) console.warn(`let op, ${naam}: omschrijving is ${oms.length} tekens`);
    if (titel.length > 72) console.warn(`let op, ${naam}: titel is ${titel.length} tekens`);
    if (!/rel="canonical"/.test(h)) fout.push(`${naam}: geen canonical`);
  }
  if (/[\u2013\u2014]/.test(h.replace(/<script[\s\S]*?<\/script>/g, ""))) fout.push(`${naam}: lange streep in de tekst`);
  for (const [, l] of h.matchAll(/(?:href|src)="(\/[^"#]*)/g)) {
    const p = l.split("?")[0];
    if (p !== "/" && ![p, p + ".html"].some((x) => existsSync(UIT + x))) fout.push(`${naam}: kapotte link ${l}`);
  }
  for (const [, j] of h.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(j);
}
const map = readFileSync(`${UIT}/sitemap.xml`, "utf8");
for (const [, u] of map.matchAll(/<loc>https:\/\/camperverkoop\.nl(.*?)<\/loc>/g)) if (u !== "/" && !existsSync(`${UIT}${u}.html`)) fout.push(`sitemap: ${u} bestaat niet`);
if (fout.length) { console.error([...new Set(fout)].join("\n")); process.exit(1); }
console.log(`${paginas.length} pagina's gecontroleerd, geen fouten`);
