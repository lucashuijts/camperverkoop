import { HeadContent, Outlet, Scripts, createRootRoute, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import css from "../styles.css?url";
import { Kop, MobieleKnop, Onderkant } from "@/components/Opzet";
import { ADRES, BEDRIJF, EMAIL, MERK, SITE_URL } from "@/lib/site";
import { NietGevonden } from "@/components/NietGevonden";

const ORGANISATIE = {
  "@context": "https://schema.org", "@type": "Organization", name: MERK, legalName: BEDRIJF, url: SITE_URL, email: EMAIL,
  logo: `${SITE_URL}/icon-512.png`, areaServed: "NL",
  address: { "@type": "PostalAddress", streetAddress: ADRES.split(",")[0], postalCode: "1075 XJ", addressLocality: "Amsterdam", addressCountry: "NL" },
};

export const Route = createRootRoute({
  head: () => ({
    meta: [{ charSet: "utf-8" }, { name: "viewport", content: "width=device-width, initial-scale=1" }, { name: "theme-color", content: "#16305c" }],
    links: [
      { rel: "stylesheet", href: css },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
      { rel: "preload", href: "/fonts/overpass.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
      { rel: "preload", href: "/fonts/atkinson.woff2", as: "font", type: "font/woff2", crossOrigin: "anonymous" },
    ],
  }),
  component: Basis,
  notFoundComponent: NietGevonden,
});

function Basis() {
  const pad = useRouterState({ select: (s) => s.location.pathname });
  // De knop onderin verschijnt als het formulier uit beeld is.
  useEffect(() => {
    const form = document.getElementById("aanvraag"), knop = document.querySelector<HTMLElement>("[data-knop]");
    if (!form || !knop) return;
    const io = new IntersectionObserver(([e]) => { knop.dataset.toon = e && !e.isIntersecting ? "ja" : "nee"; });
    io.observe(form);
    return () => io.disconnect();
  }, [pad]);
  return (
    <html lang="nl">
      <head><HeadContent /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ORGANISATIE) }} /></head>
      <body>
        <a href="#inhoud" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-geel focus:p-3">Naar de inhoud</a>
        <Kop pad={pad} /><main id="inhoud"><Outlet /></main><Onderkant /><MobieleKnop /><Scripts />
      </body>
    </html>
  );
}
