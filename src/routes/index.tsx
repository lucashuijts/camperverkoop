import { createFileRoute } from "@tanstack/react-router";
import { Aanvraag } from "@/components/Aanvraag";
import { Voertuig, type Type } from "@/components/Voertuigen";
import { BLOGS, groep } from "@/lib/inhoud";
import { faqGegevens, kop, type Vraag } from "@/lib/site";

const RIJ: [Type, string, string][] = [
  ["buscamper", "Buscamper", "/buscamper-verkopen"], ["half-integraal", "Half-integraal", "/half-integraal-camper-verkopen"],
  ["integraal", "Integraal", "/integraal-camper-verkopen"], ["alkoof", "Alkoof", "/alkoof-camper-verkopen"], ["caravan", "Caravan", "/caravan-verkopen"],
];
const FAQ: Vraag[] = [
  { q: "Wat kost het om mijn camper via Camperverkoop.nl te verkopen?", a: "Niets. Het bedrijf dat uw aanvraag ontvangt, betaalt ons een vergoeding. U betaalt geen advertentie, geen commissie en geen inschrijving." },
  { q: "Koopt Camperverkoop.nl zelf campers?", a: "Nee. Wij brengen u in contact met camper- en caravanbedrijven. Een verkoop sluit u rechtstreeks met het bedrijf." },
  { q: "Zit ik ergens aan vast als ik mijn camper aanmeld?", a: "Nee. Aanmelden is gratis. U beslist zelf of u een bod aanneemt." },
  { q: "Wie krijgt mijn gegevens?", a: "Maximaal drie bedrijven die passen bij uw voertuig en regio. We verkopen uw gegevens niet aan adverteerders." },
  { q: "Kan ik ook een oude camper of een camper met schade aanmelden?", a: "Ja. Geef het bouwjaar en de schade eerlijk op, dan zoeken we een bedrijf dat zulke campers inkoopt." },
];

export const Route = createFileRoute("/")({
  head: () => kop("Camper verkopen aan een erkend bedrijf | Camperverkoop.nl", "Camper of caravan verkopen? Vul één keer uw kenteken in. Wij sturen uw aanvraag naar maximaal drie erkende bedrijven. Gratis en zonder verplichting.", "/"),
  component: Home,
});

function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", ...faqGegevens(FAQ) }) }} />
      <section className="bg-lucht">
        <div className="kader grid gap-8 pt-9 pb-12 lg:grid-cols-[minmax(0,1fr)_27rem] lg:gap-14 lg:pt-16 lg:pb-20">
          <div>
            <h1 className="text-[2.5rem] leading-[1.05] sm:text-5xl lg:text-[3.75rem]">Camper verkopen aan een erkend bedrijf</h1>
            <p className="mt-5 max-w-xl text-xl leading-snug">Vul één keer uw kenteken in. Wij sturen uw aanvraag naar maximaal drie bedrijven die uw camper of caravan zoeken. Voor u is dat gratis.</p>
            <ul className="mt-8 hidden max-w-xl space-y-3 text-lg lg:block">
              {["Geen advertentie en geen onbekenden aan de deur", "Bedrijven met een RDW-erkenning of BOVAG-lidmaatschap", "U beslist zelf of u op een bod ingaat"].map((t) => <li key={t} className="border-l-4 border-geel pl-4">{t}</li>)}
            </ul>
            <div className="mt-10 hidden max-w-md lg:block"><Voertuig type="half-integraal" className="block w-full" /><div className="strepen" aria-hidden /></div>
          </div>
          <Aanvraag />
        </div>
      </section>

      <section aria-labelledby="types" className="border-b border-lijn bg-nevel pt-14">
        <div className="kader"><h2 id="types" className="text-3xl">Onze partners kopen deze campers en caravans</h2><p className="mt-2 max-w-2xl">Kies uw type en meld hem gratis aan.</p></div>
        <ul className="mx-auto mt-6 flex max-w-[88rem] snap-x overflow-x-auto px-5 lg:justify-center">
          {RIJ.map(([t, naam, naar]) => (
            <li key={t} className="w-60 shrink-0 snap-start lg:w-auto lg:min-w-0 lg:flex-1"><a href={naar} className="group block"><Voertuig type={t} className="block w-full" />
              <span className="block border-t-8 border-blauw py-4 text-center font-kop text-lg font-bold text-blauw underline-offset-4 group-hover:underline">{naam}</span></a></li>
          ))}
        </ul>
      </section>

      <section className="kader pt-16">
        <h2 className="text-3xl">Zo werkt het</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3">
          {[["Vul uw gegevens in", "Met het kenteken halen we merk en bouwjaar op bij de RDW. U vult de opties, een vraagprijs en een paar foto's aan."],
            ["Wij zoeken passende bedrijven", "We kijken naar type, bouwjaar en regio. Uw aanvraag gaat naar maximaal drie bedrijven die zulke campers inkopen."],
            ["U spreekt het bedrijf zelf", "Is er interesse, dan belt of mailt het bedrijf u. U maakt samen een afspraak en beslist of het bod goed genoeg is."]].map(([t, x], i) => (
            <li key={t}><span className="font-kop text-5xl font-black text-geel [-webkit-text-stroke:1.5px_var(--color-blauw)]" aria-hidden>{i + 1}</span><h3 className="mt-1 text-xl">{t}</h3><p className="mt-2">{x}</p></li>))}
        </ol>
        <p className="mt-6"><a className="underline" href="/hoe-werkt-het">Lees de hele werkwijze</a></p>
      </section>

      <section className="mt-16 bg-lucht py-14">
        <div className="kader">
          <h2 className="text-3xl">Waarom verkopen via Camperverkoop.nl?</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-7 sm:grid-cols-2">
            {[["Eén aanvraag, maximaal drie bedrijven", "U hoeft geen dealers af te bellen. Wij zoeken de bedrijven die uw type en bouwjaar inkopen."],
              ["Geen advertentie, geen kijkers", "U hoeft geen berichten van onbekenden te beantwoorden en geen proefritten te rijden."],
              ["Direct van uw naam", "Een bedrijf met de juiste RDW-erkenning schrijft de camper meteen over. U krijgt een vrijwaringsbewijs."],
              ["Gratis en zonder verplichting", "U betaalt geen commissie. Past het bod u niet, dan zegt u gewoon nee."]].map(([t, x]) => <li key={t} className="border-l-4 border-geel pl-4"><h3 className="text-xl">{t}</h3><p className="mt-1">{x}</p></li>)}
          </ul>
          <p className="mt-8"><a href="#aanvraag" className="knop px-8 text-lg">Meld uw camper gratis aan</a></p>
        </div>
      </section>

      <section className="kader grid gap-10 pt-16 lg:grid-cols-2">
        <div className="border-t-4 border-geel pt-5"><h2 className="text-2xl">Is uw camper al wat ouder?</h2><p className="mt-3">Ook een camper van vijftien, twintig of dertig jaar oud kunt u aanmelden. Er zijn opkopers en bedrijven die juist oudere campers zoeken en zelf opknappen.</p><p className="mt-3"><a className="underline" href="/oude-camper-verkopen">Oude camper verkopen</a></p></div>
        <div className="border-t-4 border-geel pt-5"><h2 className="text-2xl">Benieuwd wat hij waard is?</h2><p className="mt-3">Een bod van een bedrijf zegt meer dan een schatting. Lees waar een inkoper op let en vraag daarna gratis een bod aan.</p><p className="mt-3"><a className="underline" href="/wat-is-mijn-camper-waard">Wat is mijn camper waard?</a></p></div>
      </section>

      <section className="kader pt-16"><h2 className="text-3xl">Deze merken kunt u aanmelden</h2>
        <ul className="mt-5 flex flex-wrap gap-3">{groep("merk").map((m) => <li key={m.slug}><a href={`/${m.slug}`} className="inline-flex min-h-12 items-center rounded-md border-2 border-blauw px-5 font-kop font-bold text-blauw hover:bg-lucht">{m.menu}</a></li>)}</ul>
        <p className="mt-5 max-w-3xl">Ook campers en caravans van Bavaria, Benimar, Carado, Challenger, Chausson, Concorde, Eriba, Fendt, Fiat, Ford, Frankia, Kip, Laika, LMC, McLouis, Mercedes, Niesmann+Bischoff, Pilote, Pössl, Rapido, Rimor, Roller Team, Sunlight, Tabbert, Weinsberg en Westfalia meldt u hier aan. Staat uw merk er niet bij? U kunt elk merk aanmelden.</p></section>

      <section className="kader pt-16"><h2 className="text-3xl">Veelgestelde vragen</h2>
        <div className="mt-5 max-w-3xl">{FAQ.map((f) => <details key={f.q} className="border-t border-lijn py-4"><summary className="cursor-pointer font-kop text-lg font-bold text-blauw">{f.q}</summary><p className="mt-2">{f.a}</p></details>)}</div>
        <p className="mt-8"><a href="#aanvraag" className="knop px-8 text-lg">Meld uw camper gratis aan</a></p></section>

      <section className="kader pt-16"><div className="rounded-lg bg-nevel p-6 sm:p-8"><h2 className="text-2xl">Wie zit er achter Camperverkoop.nl?</h2>
        <p className="mt-3 max-w-3xl">Camperverkoop.nl is een dienst van Wilgenhuys B.V. uit Amsterdam, ingeschreven bij de Kamer van Koophandel onder nummer 96829931. Wij kopen zelf geen campers. Wij zoeken het bedrijf dat bij uw camper past, en dat bedrijf betaalt ons daarvoor.</p>
        <p className="mt-3"><a className="underline" href="/over-ons">Meer over ons</a></p></div></section>

      <section className="kader pt-16"><h2 className="text-3xl">Uit de blog</h2>
        <ul className="mt-5 grid gap-8 md:grid-cols-3">{BLOGS.slice(0, 3).map((b) => <li key={b.slug}><h3 className="text-xl"><a className="underline underline-offset-4" href={`/blog/${b.slug}`}>{b.titel}</a></h3><p className="mt-2">{b.omschrijving}</p></li>)}</ul></section>
    </>
  );
}
