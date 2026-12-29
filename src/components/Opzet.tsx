import { useState } from "react";
import { ADRES, BEDRIJF, EMAIL, KVK, MERK } from "@/lib/site";
import { groep } from "@/lib/inhoud";

const MENU: [string, string][] = [
  ["/", "Camper verkopen"], ["/caravan-verkopen", "Caravan verkopen"], ["/wat-is-mijn-camper-waard", "Wat is hij waard?"],
  ["/hoe-werkt-het", "Hoe werkt het?"], ["/voor-bedrijven", "Voor bedrijven"], ["/blog", "Blog"],
];

export function Logo({ licht = false }: { licht?: boolean }) {
  return (
    <a href="/" className={`flex items-center gap-2.5 font-kop text-xl font-extrabold tracking-tight ${licht ? "text-white" : "text-blauw"}`}>
      <img src="/favicon.svg" alt="" width={36} height={36} className={licht ? "rounded-md ring-1 ring-white/40" : ""} />
      <span className="pt-1">{MERK}</span>
    </a>
  );
}

export function Kop({ pad }: { pad: string }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="relative z-20 bg-white">
      <div className="kader flex h-16 items-center justify-between gap-4">
        <Logo />
        <nav aria-label="Hoofdmenu" className="hidden items-center gap-6 whitespace-nowrap xl:flex">
          {MENU.map(([naar, naam]) => <a key={naar} href={naar} aria-current={pad === naar ? "page" : undefined} className="border-b-3 border-transparent pt-1 font-semibold text-blauw hover:border-lijn aria-[current=page]:border-geel">{naam}</a>)}
        </nav>
        <button type="button" className="min-h-11 rounded-md border-2 border-blauw px-4 font-kop font-bold text-blauw xl:hidden" aria-expanded={open} aria-controls="mobielmenu" onClick={() => setOpen(!open)}>{open ? "Sluiten" : "Menu"}</button>
      </div>
      <nav id="mobielmenu" aria-label="Menu" className={`${open ? "" : "hidden"} absolute inset-x-0 top-16 border-b-4 border-geel bg-white shadow-lg xl:hidden`}>
        <ul className="kader pb-4">{[...MENU, ["/contact", "Contact"] as [string, string]].map(([naar, naam]) => <li key={naar} className="border-t border-lijn"><a href={naar} className="block py-3 text-lg font-semibold text-blauw">{naam}</a></li>)}</ul>
      </nav>
      <div className="strepen" aria-hidden />
    </header>
  );
}

export function Onderkant() {
  const kolom = (titel: string, links: [string, string][]) => (
    <div><h2 className="font-kop text-lg font-bold text-white">{titel}</h2>
      <ul className="mt-3 space-y-1.5">{links.map(([n, t]) => <li key={n}><a href={n} className="inline-block py-0.5 text-lucht hover:text-white hover:underline">{t}</a></li>)}</ul></div>
  );
  const g = (...n: string[]) => n.flatMap((x) => groep(x).map((p): [string, string] => [`/${p.slug}`, p.menu]));
  return (
    <footer className="mt-20"><div className="strepen" aria-hidden />
      <div className="bg-blauw pb-24 text-lucht lg:pb-10">
        <div className="kader grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
          <div><Logo licht /><p className="mt-4">Eén aanvraag, maximaal drie erkende camper- en caravanbedrijven.</p>
            <p className="mt-4"><a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a></p></div>
          {kolom("Verkopen", [["/", "Camper verkopen"], ...g("dienst")])}
          {kolom("Types en merken", g("type", "merk"))}
          {kolom("Informatie", [...g("info"), ["/blog", "Blog"]])}
        </div>
        <div className="kader"><p className="border-t border-white/20 pt-6 text-base">{MERK} is een dienst van {BEDRIJF}, {ADRES}. KVK {KVK}.</p></div>
      </div>
    </footer>
  );
}

// Knop onderin op mobiel, op pagina's waar het formulier uit beeld kan raken.
export const MobieleKnop = () => (
  <div className="fixed inset-x-0 bottom-0 z-10 hidden border-t border-lijn bg-white p-3 max-lg:data-[toon=ja]:block" data-knop>
    <a href="#aanvraag" className="knop w-full">Naar het formulier</a>
  </div>
);
