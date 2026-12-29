import { createFileRoute, notFound } from "@tanstack/react-router";
import { Aanvraag } from "@/components/Aanvraag";
import { Bericht } from "@/components/Bericht";
import { Voertuig, isType } from "@/components/Voertuigen";
import { laadPagina } from "@/lib/inhoud";
import { MERK, SITE_URL, faqGegevens, kop, kruimels } from "@/lib/site";

export const Route = createFileRoute("/$slug")({
  loader: async ({ params }) => { const p = await laadPagina(params.slug); if (!p) throw notFound(); return p; },
  head: ({ loaderData: p }) => (p ? kop(p.googletitel, p.omschrijving, `/${p.slug}`) : {}),
  component: Pagina,
});

function Pagina() {
  const p = Route.useLoaderData();
  const dienst = p.groep !== "info";
  const ld = { "@context": "https://schema.org", "@graph": [
    ...(dienst ? [{ "@type": "Service", name: p.titel, description: p.omschrijving, areaServed: "NL", url: `${SITE_URL}/${p.slug}`, provider: { "@type": "Organization", name: MERK, url: SITE_URL } }] : []),
    ...(p.faq.length ? [faqGegevens(p.faq)] : []),
    kruimels([["Home", "/"], [p.titel, `/${p.slug}`]]),
  ] };
  const f = p.formulier;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className={`kader grid gap-x-12 gap-y-8 pt-10 lg:pt-14 ${f === "geen" ? "" : "lg:grid-cols-[minmax(0,1fr)_27rem] lg:grid-rows-[auto_1fr]"}`}>
        <div><h1 className="text-4xl lg:text-5xl">{p.titel}</h1><p className="mt-4 max-w-2xl text-xl leading-snug">{p.intro}</p></div>
        {f !== "geen" && <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">{f === "contact" || f === "bedrijf" ? <Bericht bedrijf={f === "bedrijf"} /> : <Aanvraag soort={p.soort} />}</div>}
        <div className="min-w-0">
          {p.foto ? <img src={`/fotos/${p.foto}.webp`} srcSet={`/fotos/${p.foto}-klein.webp 640w, /fotos/${p.foto}.webp 1280w`} sizes="(min-width: 1024px) 42rem, 100vw" alt={p.fototekst ?? ""} width={1280} height={853} loading="lazy" className="mb-10 rounded-lg" />
            : isType(p.beeld) && <div className="mb-10 max-w-2xl"><Voertuig type={p.beeld} className="mx-auto block w-4/5" /><div className="strepen" aria-hidden /></div>}
          <div className="tekst" dangerouslySetInnerHTML={{ __html: p.html }} />
          {dienst && <div className="mt-12 rounded-lg bg-lucht p-6"><h2 className="text-2xl">Klaar om te verkopen?</h2><p className="mt-2">Eén aanvraag, maximaal drie erkende bedrijven. Gratis en zonder verplichting.</p><p className="mt-5"><a href="#aanvraag" className="knop px-8 text-lg">Meld hem gratis aan</a></p></div>}
        </div>
      </div>
    </>
  );
}
