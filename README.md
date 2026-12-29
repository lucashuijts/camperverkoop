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

## Online zetten op Netlify

1. Netlify, Add new site, Import an existing project, kies de GitHub-repository `camperverkoop`. De instellingen staan al in `netlify.toml`.
2. Voeg bij Domain management camperverkoop.nl toe en maak dat het hoofddomein. Netlify toont welke DNS-regels nodig zijn. Zet die bij Mijndomein. De nameservers blijven bij Mijndomein.
3. Het mailadres staat op één plek, bij `EMAIL` in `src/lib/site.ts`. In de teksten staat `{{EMAIL}}`.
4. Zet in Netlify bij Forms de form detection aan en publiceer daarna opnieuw. Voeg een e-mailmelding toe naar verkoopleads@gmail.com. Doe dan een testaanvraag. De formulieren en velden staan in `public/formulieren.html`. Een nieuw veld moet daar ook bij.
5. Voeg de site toe aan Google Search Console en dien `sitemap.xml` in.

Elke publicatie kost Netlify-credits. Bundel wijzigingen dus zo veel mogelijk.

## Snelheid

Na het bouwen haalt `scripts/licht.mjs` React en de router uit elke pagina en zet het de stijl in de HTML. Er blijft één klein script over, `src/eiland.tsx`, met Preact. Dat doet de formulieren, het menu en de knop onderin.

- Gebruik op pagina's dus geen `useState`, `useEffect` of `onClick`. Die werken alleen binnen `AanvraagFormulier` en `BerichtFormulier`.
- De lettertypen in `public/fonts` zijn verkleind. Overpass heeft gewicht 400 tot 800, Atkinson 400 tot 700, met alleen West- en Midden-Europese tekens.
- Voeg geen volgscripts, externe lettertypen of zware afbeeldingen toe.

Het veld "staat" is op verzoek van Lucas uit het formulier gehaald, omdat het te subjectief is. Zet het niet terug.
