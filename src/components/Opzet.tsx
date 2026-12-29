import { ADRES, BEDRIJF, EMAIL, KVK, MERK } from "@/lib/site";
import { groep } from "@/lib/inhoud";

const MENU: [string, string][] = [
  ["/", "Camper verkopen"], ["/caravan-verkopen", "Caravan verkopen"], ["/wat-is-mijn-camper-waard", "Wat is hij waard?"],
  ["/hoe-werkt-het", "Hoe werkt het?"], ["/voor-bedrijven", "Voor bedrijven"], ["/blog", "Blog"],
];

// De camper uit het oorspronkelijke logo, opnieuw getekend. De kleur volgt de tekst.
const LogoCamper = () => (
  <svg viewBox="0 23 341 179" className="h-12 w-auto shrink-0" aria-hidden>
    <g fill="currentColor">
      <path d="M60 25H139L191 40H337a3 3 0 0 1 3 3V174a3 3 0 0 1-3 3H257.5V172a23 24.5 0 0 0-46 0V177H69.5V172a23 24.5 0 0 0-46 0V178H12C5 178 2 172 1.5 162L0 157H2C2 144 4 134 10 129C17 122 26 116 34.5 110.5V100Q35 97 39.5 97V105L61.5 75H65.5V70Q45 69 28 65.5C22 63.5 21 59 22 54.5C27 40 40 26 60 25Z" />
      <circle cx="46" cy="172.5" r="20" /><circle cx="235" cy="171.5" r="19.5" /><ellipse cx="169.5" cy="195" rx="169" ry="6" />
    </g>
    <g fill="#ffc917">
      <rect x="64" y="34.5" width="38" height="22.5" rx="1.5" /><path d="M63 80H67L55 115H39.5ZM71.5 79H92.5A2 2 0 0 1 94.5 81V113A2 2 0 0 1 92.5 115H59.5Z" />
      <path d="M154.5 79H174.5A1.5 1.5 0 0 1 176 80.5V167A1.5 1.5 0 0 1 174.5 168.5H154.5A1.5 1.5 0 0 1 153 167V80.5A1.5 1.5 0 0 1 154.5 79ZM167.5 117.5V129H172V117.5Z" fillRule="evenodd" />
      <rect x="189" y="72" width="31" height="28.5" rx="1.5" /><rect x="249.5" y="72" width="59.5" height="35" rx="1.5" />
    </g>
  </svg>
);

export function Logo({ licht = false }: { licht?: boolean }) {
  return (
    <a href="/" aria-label={MERK} className={`flex items-center gap-2.5 font-kop text-[1.4375rem] leading-none font-extrabold tracking-tight ${licht ? "text-white" : "text-blauw"}`}>
      <LogoCamper /><span className="pt-1" aria-hidden>Camper<br />verkoop.nl</span>
    </a>
  );
}

export function Kop({ pad }: { pad: string }) {
  return (
    <header className="relative z-20 bg-white">
      <div className="kader flex h-16 items-center justify-between gap-2 md:gap-6 xl:h-24">
        <Logo />
        <div className="ml-auto hidden flex-col items-end gap-2 md:flex">
        <a href={`mailto:${EMAIL}`} className="flex items-center gap-2 font-semibold text-blauw underline decoration-lijn underline-offset-4 hover:decoration-blauw">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden><rect x="2.5" y="5" width="19" height="14" rx="1.5" /><path d="m3 6.5 9 7 9-7" /></svg>{EMAIL}
        </a>
        <nav aria-label="Hoofdmenu" className="hidden items-center gap-6 whitespace-nowrap xl:flex">
          {MENU.map(([naar, naam]) => <a key={naar} href={naar} aria-current={pad === naar ? "page" : undefined} className="border-b-3 border-transparent pt-1 font-semibold text-blauw hover:border-lijn aria-[current=page]:border-geel">{naam}</a>)}
        </nav></div>
        <button type="button" className="min-h-11 rounded-md border-2 border-blauw px-3 font-kop font-bold text-blauw sm:px-4 xl:hidden" aria-expanded={false} aria-controls="mobielmenu">Menu</button>
      </div>
      <nav id="mobielmenu" aria-label="Menu" className="absolute inset-x-0 top-16 hidden border-b-4 border-geel bg-white shadow-lg xl:hidden">
        <ul className="kader pb-4">{[...MENU, ["/contact", "Contact"] as [string, string]].map(([naar, naam]) => <li key={naar} className="border-t border-lijn"><a href={naar} className="block py-3 text-lg font-semibold text-blauw">{naam}</a></li>)}
          <li className="border-t border-lijn md:hidden"><a href={`mailto:${EMAIL}`} className="block py-3 text-lg font-semibold text-blauw underline underline-offset-4">{EMAIL}</a></li></ul>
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
