// Maakt de gebouwde pagina's zo licht mogelijk. React en de router zijn alleen nodig om de
// HTML te maken. Daarna gaan ze eruit en blijft er één klein script over (src/eiland.tsx).
import { readFileSync, writeFileSync, readdirSync, statSync, rmSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { build } from "vite";
const UIT = "dist/client";

const uit = await build({
  configFile: false, publicDir: false, logLevel: "warn",
  resolve: { alias: [
    { find: "@", replacement: fileURLToPath(new URL("../src", import.meta.url)) },
    { find: "react/jsx-runtime", replacement: "preact/jsx-runtime" },
    { find: /^react$/, replacement: "preact/compat" },
  ] },
  oxc: { jsx: { runtime: "automatic", importSource: "preact" } },
  build: { write: false, minify: true, target: "es2022", modulePreload: false, rollupOptions: { input: "src/eiland.tsx" } },
});
const js = [uit].flat()[0].output.find((o) => o.type === "chunk").code;
const css = readdirSync(`${UIT}/assets`).filter((f) => f.endsWith(".css")).map((f) => readFileSync(`${UIT}/assets/${f}`, "utf8")).join("");
if (!css || js.length < 5000) throw new Error("Stijl of script ontbreekt");
rmSync(`${UIT}/assets`, { recursive: true }); mkdirSync(`${UIT}/assets`);
const script = `/assets/eiland-${createHash("sha256").update(js).digest("hex").slice(0, 10)}.js`;
writeFileSync(UIT + script, js);

// Pagina's alvast ophalen zodra iemand op een link gaat staan of erop drukt.
const vooruit = JSON.stringify({ prefetch: [{ where: { and: [{ href_matches: "/*" }, { not: { href_matches: "/*.*" } }] }, eagerness: "moderate" }] });
const alle = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? alle(p) : [p]; });
for (const f of alle(UIT).filter((f) => f.endsWith(".html") && !f.endsWith("formulieren.html"))) {
  let h = readFileSync(f, "utf8");
  h = h.replace(/<link rel="modulepreload"[^>]*>/g, "").replace(/<link rel="stylesheet"[^>]*>/g, "")
    .replace(/<script(?![^>]*ld\+json)[^>]*>[\s\S]*?<\/script>/g, "")
    .replace("</head>", () => `<style>${css}</style><script type="module" src="${script}"></script><script type="speculationrules">${vooruit}</script></head>`);
  if (/\/assets\/(?!eiland)/.test(h)) throw new Error(`${f}: verwijst nog naar een verwijderd bestand`);
  writeFileSync(f, h);
}
console.log(`Lichte pagina's klaar, script ${(js.length / 1024).toFixed(0)} kB`);
