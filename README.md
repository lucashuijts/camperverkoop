# Camperverkoop.nl

Statische leadsite, gebouwd met TanStack Start, React en Tailwind. Er is geen server of database.

## Werken aan de site

    npm install
    npm run dev
    npm run build

`npm run build` maakt de site in `dist/client` en controleert daarna links, titels, sitemap en lange strepen.

## Teksten

- Pagina's staan in `src/content/paginas/<adres>.md`, artikelen in `src/content/blog/<adres>.md`.
- Een nieuw bestand is een nieuwe pagina. Menu onderaan, sitemap en llms.txt gaan vanzelf mee.
- Kop van een pagina: `titel`, `googletitel`, `omschrijving`, `intro`, `groep` (dienst, type, merk of info). Verder kan: `menu`, `beeld`, `soort` (Caravan), `formulier` (contact, bedrijf of geen), `foto` en `fototekst`.
- Kop van een artikel: `titel`, `omschrijving`, `datum`, `onderwerp`.
- Onder `## Veelgestelde vragen` wordt elke `###` ook als FAQ-gegevens voor Google meegegeven.

## Foto's

Zet `public/fotos/<naam>.webp` (1280 breed) en `<naam>-klein.webp` (640 breed) neer en vul bij de pagina `foto: <naam>` in. De foto vervangt dan de tekening.

## Online zetten op Cloudflare Pages

1. Cloudflare, Workers en Pages, Pages, koppel de GitHub-repository `camperverkoop`.
2. Build command `npm run build`, output directory `dist/client`. Node 22 staat in `.nvmrc`.
3. Voeg het domein camperverkoop.nl toe aan Cloudflare en zet bij Mijndomein de nameservers om.
4. Zet Email Routing aan en stuur info@camperverkoop.nl door naar de eigen mailbox.
5. Koppel camperverkoop.nl en www.camperverkoop.nl aan het Pages-project. Stuur www met een Redirect Rule door naar camperverkoop.nl.
6. Doe één testaanvraag. FormSubmit mailt dan een activatielink. Pas na het aanklikken komen aanvragen binnen. Vul daarna de code van FormSubmit in bij `FORM_DOEL` in `src/lib/site.ts`.
7. Voeg de site toe aan Google Search Console en dien `sitemap.xml` in.
