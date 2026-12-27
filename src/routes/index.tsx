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
  { q: "Krijg ik zeker een bod?", a: "Dat kunnen we niet beloven. Het hangt af van merk, leeftijd, staat en waar bedrijven op dat moment naar zoeken. Is er interesse, dan neemt een bedrijf zelf contact met u op." },
  { q: "Wie krijgt mijn gegevens?", a: "Maximaal drie bedrijven die passen bij uw voertuig en regio. We vragen daar vooraf uw toestemming voor en verkopen uw gegevens niet aan adverteerders." },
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
          </div>
          <Aanvraag />
        </div>
      </section>

      <section aria-labelledby="types" className="border-b border-lijn bg-nevel pt-14">
        <div className="kader"><h2 id="types" className="text-3xl">Welke heeft u?</h2><p className="mt-2 max-w-2xl">Elk type heeft eigen kopers en eigen aandachtspunten.</p></div>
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
          {[["Vul uw gegevens in", "Met het kenteken halen we merk en bouwjaar op bij de RDW. U vult de staat, een richtprijs en een paar foto's aan."],
            ["Wij zoeken passende bedrijven", "Niet elk bedrijf koopt elk type of elk bouwjaar. Uw aanvraag gaat naar maximaal drie bedrijven die er iets mee kunnen."],
            ["U spreekt het bedrijf zelf", "Is er interesse, dan belt of mailt het bedrijf u. U maakt samen een afspraak en beslist of het bod goed genoeg is."]].map(([t, x], i) => (
            <li key={t}><span className="font-kop text-5xl font-black text-geel [-webkit-text-stroke:1.5px_var(--color-blauw)]" aria-hidden>{i + 1}</span><h3 className="mt-1 text-xl">{t}</h3><p className="mt-2">{x}</p></li>))}
        </ol>
        <p className="mt-6"><a className="underline" href="/hoe-werkt-het">Lees de hele werkwijze</a></p>
      </section>

      <section className="kader pt-16">
        <h2 className="text-3xl">Zelf verkopen of aan een bedrijf?</h2>
        <p className="mt-2 max-w-2xl">Zelf verkopen levert vaak meer op. Een bedrijf neemt u het werk en een deel van het risico uit handen. Wat past, hangt af van uw tijd en uw camper.</p>
        <div className="tabel mt-6"><table className="min-w-[40rem]">
          <thead><tr><th scope="col"><span className="sr-only">Onderdeel</span></th><th scope="col">Zelf verkopen</th><th scope="col">Aan een bedrijf</th><th scope="col">In consignatie</th></tr></thead>
          <tbody>{[["Opbrengst", "Vaak het hoogst", "Lager, want het bedrijf moet hem nog doorverkopen", "Daartussenin, na aftrek van een vergoeding"],
            ["Uw werk", "Foto's, advertentie, telefoon en proefritten", "Aanvraag invullen en één afspraak", "Camper brengen en afspraken maken"],
            ["Duur", "Niet te voorspellen", "Meestal kort na akkoord", "Tot er een koper is"],
            ["Na de verkoop", "Koper kan bij u terugkomen over gebreken", "Een bedrijf beoordeelt de camper zelf vooraf", "Hangt af van het contract"]].map((r) => <tr key={r[0]}><th scope="row" className="!border-b-lijn !border-b">{r[0]}</th>{r.slice(1).map((c) => <td key={c}>{c}</td>)}</tr>)}</tbody>
        </table></div>
      </section>

      <section className="kader grid gap-10 pt-16 lg:grid-cols-2">
        <div className="border-t-4 border-geel pt-5"><h2 className="text-2xl">Is uw camper al wat ouder?</h2><p className="mt-3">Veel dealers kopen alleen jonge campers in. Voor een camper van vijftien of dertig jaar oud zijn er andere kopers, zoals opkopers en bedrijven die zelf opknappen. Meld hem gerust aan.</p><p className="mt-3"><a className="underline" href="/oude-camper-verkopen">Oude camper verkopen</a></p></div>
        <div className="border-t-4 border-geel pt-5"><h2 className="text-2xl">Eerst weten wat hij waard is?</h2><p className="mt-3">Er bestaat geen vaste koerslijst voor campers. Vocht, onderhoud, kilometers en indeling maken samen de prijs. We leggen uit waar een inkoper op let.</p><p className="mt-3"><a className="underline" href="/wat-is-mijn-camper-waard">Wat is mijn camper waard?</a></p></div>
      </section>

      <section className="kader pt-16"><h2 className="text-3xl">Verkopen per merk</h2>
        <ul className="mt-5 flex flex-wrap gap-3">{groep("merk").map((m) => <li key={m.slug}><a href={`/${m.slug}`} className="inline-flex min-h-12 items-center rounded-md border-2 border-blauw px-5 font-kop font-bold text-blauw hover:bg-lucht">{m.menu}</a></li>)}</ul>
        <p className="mt-4">Staat uw merk er niet bij? U kunt elk merk aanmelden.</p></section>

      <section className="kader pt-16"><h2 className="text-3xl">Veelgestelde vragen</h2>
        <div className="mt-5 max-w-3xl">{FAQ.map((f) => <details key={f.q} className="border-t border-lijn py-4"><summary className="cursor-pointer font-kop text-lg font-bold text-blauw">{f.q}</summary><p className="mt-2">{f.a}</p></details>)}</div></section>

      <section className="kader pt-16"><h2 className="text-3xl">Uit de blog</h2>
        <ul className="mt-5 grid gap-8 md:grid-cols-3">{BLOGS.slice(0, 3).map((b) => <li key={b.slug}><h3 className="text-xl"><a className="underline underline-offset-4" href={`/blog/${b.slug}`}>{b.titel}</a></h3><p className="mt-2">{b.omschrijving}</p></li>)}</ul></section>
    </>
  );
}
