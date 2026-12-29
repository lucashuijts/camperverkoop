import { createFileRoute, notFound } from "@tanstack/react-router";
import { Aanvraag } from "@/components/Aanvraag";
import { BLOGS, laadBlog } from "@/lib/inhoud";
import { MERK, SITE_URL, faqGegevens, kop, kruimels } from "@/lib/site";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => { const b = await laadBlog(params.slug); if (!b) throw notFound(); return b; },
  head: ({ loaderData: b }) => (b ? kop(`${b.titel} | ${MERK}`, b.omschrijving, `/blog/${b.slug}`, "article") : {}),
  component: Artikel,
});

function Artikel() {
  const b = Route.useLoaderData();
  const meer = [...BLOGS].filter((x) => x.slug !== b.slug).sort((x, y) => Number(y.onderwerp === b.onderwerp) - Number(x.onderwerp === b.onderwerp)).slice(0, 3);
  const ld = { "@context": "https://schema.org", "@graph": [
    { "@type": "Article", headline: b.titel, description: b.omschrijving, datePublished: b.datum, dateModified: b.datum, inLanguage: "nl-NL", mainEntityOfPage: `${SITE_URL}/blog/${b.slug}`, image: `${SITE_URL}/og.png`,
      author: { "@type": "Organization", name: MERK, url: SITE_URL }, publisher: { "@type": "Organization", name: MERK, logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png` } } },
    ...(b.faq.length ? [faqGegevens(b.faq)] : []), kruimels([["Home", "/"], ["Blog", "/blog"], [b.titel, `/blog/${b.slug}`]]),
  ] };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="kader grid gap-12 pt-10 lg:grid-cols-[minmax(0,1fr)_27rem] lg:pt-14">
        <article><a href="/blog" className="underline">Alle artikelen</a>
          <h1 className="mt-4 max-w-2xl text-4xl">{b.titel}</h1><p className="mt-3 text-base text-zacht">{b.minuten} minuten lezen</p>
          <div className="tekst mt-8" dangerouslySetInnerHTML={{ __html: b.html }} />
          {meer.length > 0 && <div className="mt-14 max-w-2xl border-t-4 border-geel pt-6"><h2 className="text-xl">Lees ook</h2>
            <ul className="mt-3 space-y-2">{meer.map((m) => <li key={m.slug}><a className="underline" href={`/blog/${m.slug}`}>{m.titel}</a></li>)}</ul></div>}
        </article>
        <aside><Aanvraag soort={b.onderwerp === "Caravan" ? "Caravan" : "Camper"} /></aside>
      </div>
    </>
  );
}
