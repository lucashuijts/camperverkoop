// Het enige script op de site: de formulieren, het menu en de knop onderin.
// De rest van elke pagina is gewone HTML. Bij het bouwen vervangt Preact hier React,
// omdat dat veel kleiner is (zie scripts/licht.mjs).
import { hydrate } from "preact";
import { AanvraagFormulier } from "@/components/Aanvraag";
import { BerichtFormulier } from "@/components/Bericht";

const DELEN = { aanvraag: AanvraagFormulier, bericht: BerichtFormulier } as const;
for (const el of document.querySelectorAll<HTMLElement>("[data-eiland]")) {
  const Deel = DELEN[el.dataset.eiland as keyof typeof DELEN] as unknown as (p: object) => never;
  hydrate(<Deel {...JSON.parse(el.dataset.props ?? "{}")} />, el);
}

const menuknop = document.querySelector<HTMLButtonElement>("[aria-controls=mobielmenu]"), menu = document.getElementById("mobielmenu");
menuknop?.addEventListener("click", () => {
  const open = menuknop.getAttribute("aria-expanded") !== "true";
  menuknop.setAttribute("aria-expanded", String(open));
  menuknop.textContent = open ? "Sluiten" : "Menu";
  menu?.classList.toggle("hidden", !open);
});

// De knop onderin verschijnt als het formulier uit beeld is.
const form = document.getElementById("aanvraag"), knop = document.querySelector<HTMLElement>("[data-knop]");
if (form && knop) new IntersectionObserver(([e]) => { knop.dataset.toon = e && !e.isIntersecting ? "ja" : "nee"; }).observe(form);

// Alvast verbinding maken met de RDW zodra iemand het kentekenveld kiest.
document.getElementById("a-kenteken")?.addEventListener("focus", () => {
  const l = document.createElement("link");
  l.rel = "preconnect"; l.href = "https://opendata.rdw.nl"; l.crossOrigin = "anonymous";
  document.head.append(l);
}, { once: true });
