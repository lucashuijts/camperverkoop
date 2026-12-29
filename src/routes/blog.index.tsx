import { createFileRoute } from "@tanstack/react-router";
import { BLOGS } from "@/lib/inhoud";
import { kop } from "@/lib/site";

export const Route = createFileRoute("/blog/")({
  head: () => kop("Blog over camper en caravan verkopen | Camperverkoop.nl", "Praktische artikelen over het verkopen van uw camper of caravan. Over papieren, waarde, vocht, foto's en het moment van verkoop.", "/blog"),
  component: () => (
    <div className="kader pt-10 lg:pt-14">
      <h1 className="text-4xl lg:text-5xl">Goed voorbereid verkopen</h1>
      <p className="mt-4 max-w-2xl text-xl leading-snug">Uitleg over papieren, waarde en onderhoud, voor wie een camper of caravan van de hand wil doen.</p>
      <ul className="mt-10 max-w-3xl">{BLOGS.map((b) => (
        <li key={b.slug} className="border-t border-lijn py-6"><h2 className="text-2xl"><a className="hover:underline" href={`/blog/${b.slug}`}>{b.titel}</a></h2>
          <p className="mt-2">{b.omschrijving}</p><p className="mt-1 text-base text-zacht">{b.minuten} minuten lezen</p></li>))}</ul>
    </div>
  ),
});
