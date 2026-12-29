import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { PROVINCIES, verstuurFormulier } from "@/lib/site";
import { metStreepjes, schoon, zoekKenteken } from "@/lib/kenteken";

// Aanvraagformulier in drie stappen met een bedankstap. De bedankstap
// verschijnt pas als Netlify de aanvraag heeft ontvangen.
const MAX_BYTES = 7.5 * 1024 * 1024;
const LEEG = {
  soort: "Camper", kenteken: "", merk: "", bouwjaar: "", km: "", versnelling: "", prijs: "", advertentie: "", opmerking: "",
  naam: "", telefoon: "", email: "", plaats: "", provincie: "",
};
type Velden = typeof LEEG;
type Sleutel = keyof Velden | "delen" | "fotos";
type Fouten = Partial<Record<Sleutel, string>>;
const VERSNELLING = ["Handgeschakeld", "Automaat", "Weet ik niet"];
const STAPPEN = ["Voertuig", "Details en prijs", "Uw gegevens"];

// Foto's van een telefoon zijn vaak 4 MB of meer. Verkleinen scheelt veel wachttijd.
async function verklein(f: File): Promise<File> {
  try {
    const b = await createImageBitmap(f, { imageOrientation: "from-image" });
    const s = Math.min(1, 1600 / Math.max(b.width, b.height));
    const c = document.createElement("canvas");
    c.width = Math.round(b.width * s); c.height = Math.round(b.height * s);
    c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height);
    const blob = await new Promise<Blob | null>((r) => c.toBlob(r, "image/jpeg", 0.8));
    if (!blob || blob.size >= f.size) return f;
    return new File([blob], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
  } catch { return f; }
}

function Rij({ id, label, fout, hulp, children }: { id: string; label: string; fout?: string; hulp?: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-1 block font-semibold text-blauw">{label}</label>
      {children}
      {hulp && !fout && <p id={`${id}-hulp`} className="mt-1 text-base text-zacht">{hulp}</p>}
      {fout && <p id={`${id}-fout`} role="alert" className="mt-1 text-base font-semibold text-fout">{fout}</p>}
    </div>
  );
}

export const Aanvraag = ({ soort = "Camper" }: { soort?: string }) => (
  <div className="contents" data-eiland="aanvraag" data-props={JSON.stringify({ soort })}><AanvraagFormulier soort={soort} /></div>
);

export function AanvraagFormulier({ soort = "Camper" }: { soort?: string }) {
  const [stap, setStap] = useState(0);
  const [v, setV] = useState<Velden>({ ...LEEG, soort });
  const [delen, setDelen] = useState(false);
  const [fotos, setFotos] = useState<File[]>([]);
  const [fout, setFout] = useState<Fouten>({});
  const [rdw, setRdw] = useState("");
  const [fotovraag, setFotovraag] = useState(false);
  const [bezig, setBezig] = useState(false);
  const [mislukt, setMislukt] = useState(false);
  const valstrik = useRef<HTMLInputElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const auto = useRef({ merk: "", bouwjaar: "" });
  const caravan = v.soort === "Caravan";
  const oud = Number(v.bouwjaar) > 0 && Number(v.bouwjaar) < 2012;

  const wis = (k: Sleutel) => setFout((f) => { const n = { ...f }; delete n[k]; return n; });
  const zet = (k: keyof Velden, w: string) => { setV((p) => ({ ...p, [k]: w })); wis(k); };

  useEffect(() => {
    const k = schoon(v.kenteken);
    if (k.length !== 6) { setRdw(""); return; }
    const stop = new AbortController();
    const t = setTimeout(async () => {
      setRdw("Even zoeken bij de RDW");
      try {
        const g = await zoekKenteken(k, stop.signal);
        if (!g) { setRdw("Dit kenteken vinden we niet bij de RDW. Vul merk en bouwjaar zelf in."); return; }
        setRdw("Gevonden bij de RDW. Klopt het niet helemaal? Pas het gerust aan.");
        setV((p) => {
          const n = { ...p };
          if (g.soort) n.soort = g.soort;
          if (!p.merk || p.merk === auto.current.merk) n.merk = g.merk;
          if (!p.bouwjaar || p.bouwjaar === auto.current.bouwjaar) n.bouwjaar = g.bouwjaar;
          auto.current = { merk: g.merk, bouwjaar: g.bouwjaar };
          return n;
        });
        setFout({});
      } catch { if (!stop.signal.aborted) setRdw("De RDW is nu niet bereikbaar. Vul merk en bouwjaar zelf in."); }
    }, 150);
    return () => { clearTimeout(t); stop.abort(); };
  }, [v.kenteken]);

  function controleer(s: number): Fouten {
    const f: Fouten = {};
    if (s === 0) {
      if (v.kenteken && schoon(v.kenteken).length !== 6) f.kenteken = "Een kenteken heeft 6 letters en cijfers. Weet u het niet, laat het dan leeg.";
      if (v.merk.trim().length < 2) f.merk = "Vul het merk in, bijvoorbeeld Hymer B 544";
      const j = Number(v.bouwjaar);
      if (!(j >= 1950 && j <= new Date().getFullYear() + 1)) f.bouwjaar = "Vul een jaartal in, bijvoorbeeld 2014";
    }
    if (s === 1 && fotos.reduce((t, x) => t + x.size, 0) > MAX_BYTES) f.fotos = "De foto's zijn samen te groot. Haal er een paar weg.";
    if (s === 2) {
      if (v.naam.trim().length < 2) f.naam = "Vul uw naam in";
      if (v.telefoon.replace(/\D/g, "").length < 10) f.telefoon = "Vul een telefoonnummer van 10 cijfers in";
      if (!/^\S+@\S+\.\S{2,}$/.test(v.email.trim())) f.email = "Vul een geldig e-mailadres in";
      if (!v.provincie) f.provincie = "Kies de provincie";
      if (!delen) f.delen = "Ga akkoord met de voorwaarden en privacyverklaring om te versturen";
    }
    return f;
  }
  function naarFout(f: Fouten) {
    setFout(f);
    const eerste = Object.keys(f)[0];
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`#a-${eerste}`)?.focus());
  }
  function ga(s: number) {
    setStap(s);
    requestAnimationFrame(() => {
      const el = form.current;
      if (el && el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: "start" });
      el?.querySelector<HTMLElement>("[data-stapkop]")?.focus({ preventScroll: true });
    });
  }

  async function verstuur(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (bezig) return;
    const f = controleer(stap);
    if (Object.keys(f).length) { naarFout(f); return; }
    // Eén keer vragen om foto's. Wie ze niet heeft, kan daarna gewoon door.
    if (stap === 1 && !fotos.length && !fotovraag) { setFotovraag(true); requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("#a-fotos")?.focus()); return; }
    if (stap < 2) { ga(stap + 1); return; }
    setBezig(true); setMislukt(false);
    try {
      await verstuurFormulier("aanvraag", velden(), fotos);
      ga(3);
    } catch { setMislukt(true); }
    setBezig(false);
  }

  const inp = (k: keyof Velden, label: string, o: { type?: string; ph?: string; ac?: string; mode?: "numeric" | "tel" | "email" | "url"; hulp?: string } = {}) => (
    <Rij id={`a-${k}`} label={label} fout={fout[k]} hulp={o.hulp}>
      <input id={`a-${k}`} className="veld" type={o.type ?? "text"} inputMode={o.mode} placeholder={o.ph} autoComplete={o.ac ?? "off"} value={v[k]}
        onChange={(e) => zet(k, e.target.value)} aria-invalid={!!fout[k]} aria-describedby={fout[k] ? `a-${k}-fout` : o.hulp ? `a-${k}-hulp` : undefined} />
    </Rij>
  );

  const velden = (): Record<string, string> => ({
    subject: `Aanvraag ${v.soort.toLowerCase()}: ${v.merk} uit ${v.bouwjaar}, ${v.provincie}`,
    soort: v.soort, kenteken: metStreepjes(v.kenteken) || "niet ingevuld", merk: v.merk, bouwjaar: v.bouwjaar,
    groep: oud ? "Voor 2012" : "Vanaf 2012", kilometerstand: caravan ? "n.v.t." : v.km || "niet ingevuld",
    versnelling: caravan ? "n.v.t." : v.versnelling || "niet ingevuld",
    vraagprijs: v.prijs || "niet ingevuld", advertentie: v.advertentie.trim() || "niet ingevuld", opmerking: v.opmerking || "geen", naam: v.naam, telefoon: v.telefoon, email: v.email.trim(),
    plaats: v.plaats.trim() || "niet ingevuld", provincie: v.provincie, akkoord: delen ? "Ja" : "Nee", website: valstrik.current?.value ?? "",
  });

  return (
    <form ref={form} id="aanvraag" onSubmit={verstuur} noValidate
      className="w-full scroll-mt-20 self-start rounded-lg border-2 border-blauw bg-white p-5 sm:p-6">
      <input ref={valstrik} type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      {stap === 3 ? (
        <div aria-live="polite">
          <h2 data-stapkop tabIndex={-1} className="text-2xl outline-none">Bedankt, uw aanvraag is verstuurd</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5">
            <li>We lezen uw aanvraag na en zoeken bedrijven die {caravan ? "zo'n caravan" : "zo'n camper"} inkopen.</li>
            <li>Maximaal drie bedrijven krijgen uw gegevens. Is er interesse, dan bellen of mailen zij u zelf.</li>
            <li>U beslist of u op een bod ingaat. U zit nergens aan vast.</li>
          </ol>
          <p className="mt-4 text-zacht">Klopt er iets niet of wilt u de aanvraag intrekken? Stuur ons een bericht via de <a className="underline" href="/contact">contactpagina</a>.</p>
        </div>
      ) : (
        <>
          <div className="flex items-baseline justify-between gap-3">
            <h2 data-stapkop tabIndex={-1} className="text-xl outline-none">{stap === 0 ? <><span className="font-normal max-sm:block">Vrijblijvend</span> bod op uw {caravan ? "caravan" : "camper"}</> : STAPPEN[stap]}</h2>
            <span className="shrink-0 text-base text-zacht">Stap {stap + 1} van 3</span>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1" aria-hidden>{STAPPEN.map((s, i) => <span key={s} className={`h-1.5 ${i <= stap ? "bg-geel" : "bg-lucht"}`} />)}</div>

          <div className={stap === 0 ? "mt-5 space-y-4" : "hidden"}>
            <fieldset className="grid grid-cols-2 gap-2">
              <legend className="sr-only">Camper of caravan</legend>
              {["Camper", "Caravan"].map((s) => (
                <label key={s} className={`flex min-h-12 cursor-pointer items-center justify-center rounded-md border-2 font-bold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blauw-licht ${v.soort === s ? "border-blauw bg-blauw text-white" : "border-lijn text-blauw hover:border-blauw"}`}>
                  <input type="radio" name="keuze-soort" value={s} className="sr-only" checked={v.soort === s} onChange={() => zet("soort", s)} />{s}
                </label>
              ))}
            </fieldset>
            <div>
              <label htmlFor="a-kenteken" className="mb-1 block font-semibold text-blauw">Kenteken <span className="font-normal text-zacht">(mag leeg blijven)</span></label>
              <div className={`flex h-16 overflow-hidden rounded-md border-2 ${fout.kenteken ? "border-fout" : "border-black"} bg-geel focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-blauw-licht`}>
                <span className="flex w-9 shrink-0 items-end justify-center bg-[#0b3c9d] pb-1.5 font-kop text-base font-bold text-white" aria-hidden>NL</span>
                <input id="a-kenteken" value={v.kenteken} placeholder="AB-123-C" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={9}
                  onChange={(e) => { const w = e.target.value.toUpperCase(); zet("kenteken", schoon(w).length === 6 ? metStreepjes(w) : w); }}
                  aria-invalid={!!fout.kenteken} aria-describedby="a-rdw"
                  className="w-full min-w-0 bg-transparent px-2 pt-1 text-center font-kop text-3xl font-extrabold tracking-wide text-black outline-none placeholder:text-black/35" />
              </div>
              <p id="a-rdw" aria-live="polite" className={`mt-1 text-base ${fout.kenteken ? "font-semibold text-fout" : "text-zacht"}`}>{fout.kenteken ?? (rdw || "Wij vullen merk en bouwjaar voor u in.")}</p>
            </div>
            <div className="grid grid-cols-[1fr_7rem] gap-3">
              {inp("merk", "Merk en model", { ph: caravan ? "Knaus Sport 450" : "Hymer B 544" })}
              {inp("bouwjaar", "Bouwjaar", { ph: "2014", mode: "numeric" })}
            </div>
            {!caravan && /^(fiat|ford|peugeot|citro|renault|mercedes|volkswagen|iveco|man)/i.test(v.merk) && (
              <p className="text-base text-zacht">Staat hier alleen het merk van het onderstel? Zet dan het campermerk erbij, bijvoorbeeld Dethleffs.</p>
            )}
          </div>

          <div className={stap === 1 ? "mt-5 space-y-4" : "hidden"}>
            {inp("advertentie", `${caravan ? "Caravan" : "Camper"}advertentie`, { ph: "Eventuele link naar Marktplaats", mode: "url" })}
            {!caravan && <div className="grid grid-cols-2 gap-3">
              {inp("km", "Kilometerstand", { ph: "95.000", mode: "numeric" })}
              <Rij id="a-versnelling" label="Versnellingsbak">
                <select id="a-versnelling" className="veld" value={v.versnelling} onChange={(e) => zet("versnelling", e.target.value)}>
                  <option value="">Kies</option>{VERSNELLING.map((s) => <option key={s}>{s}</option>)}
                </select>
              </Rij>
            </div>}
            {inp("prijs", "Vraagprijs", { ph: "€ 7.500", mode: "numeric", hulp: "Niet verplicht. Het helpt een bedrijf wel om te zien of uw verwachting past." })}
            <Rij id="a-opmerking" label="Opties en bijzonderheden">
              <textarea id="a-opmerking" rows={6} className="veld" value={v.opmerking} onChange={(e) => zet("opmerking", e.target.value)} placeholder={`Vermeld hier bijzondere opties en extra's, zoals ${caravan ? "een mover, luifel, voortent of airco" : "zonnepanelen, luifel, airco, trekhaak of fietsendrager"}. Noem ook onderhoud, slaapplaatsen en schade.`} />
            </Rij>
            <div>
              <span className="mb-1 block font-semibold text-blauw">Foto's</span>
              <p className="mb-2 text-base text-zacht">Belangrijk voor een goed bod. Maak foto's van de voorkant, achterkant, binnenkant en eventuele schade.</p>
              {fotos.length > 0 && <ul className="mb-2 space-y-1">{fotos.map((f, i) => (
                <li key={f.name + i} className="flex items-center gap-2 rounded bg-nevel px-3 py-1 text-base"><span className="min-w-0 flex-1 truncate">{f.name}</span>
                  <button type="button" className="min-h-11 px-2 font-semibold underline" onClick={() => { setFotos((p) => p.filter((_, j) => j !== i)); wis("fotos"); }} aria-label={`${f.name} verwijderen`}>Verwijder</button></li>
              ))}</ul>}
              <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-blauw bg-lucht px-3 py-3 text-center font-bold text-blauw hover:bg-nevel has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-blauw-licht">
                {fotos.length ? "Nog een foto toevoegen" : "Voeg foto's toe, maximaal 8"}
                <input id="a-fotos" type="file" accept="image/*" multiple className="sr-only" onChange={async (e) => {
                  const nieuw = await Promise.all(Array.from(e.target.files ?? []).slice(0, 8).map(verklein));
                  setFotos((p) => [...p, ...nieuw].slice(0, 8)); wis("fotos");
                }} onClick={(e) => { e.currentTarget.value = ""; }} />
              </label>
              {fotovraag && !fotos.length && <p role="alert" className="mt-2 rounded border-l-4 border-geel bg-nevel px-4 py-3 text-base">U heeft nog geen foto's toegevoegd. Met foto's kan een bedrijf uw {caravan ? "caravan" : "camper"} veel beter beoordelen. Heeft u ze nu niet bij de hand, dan kunt u ook zonder verder.</p>}
              {fout.fotos && <p role="alert" className="mt-1 text-base font-semibold text-fout">{fout.fotos}</p>}
            </div>
          </div>

          <div className={stap === 2 ? "mt-5 space-y-4" : "hidden"}>
            <p className="rounded bg-nevel px-4 py-3 text-base">Uw gegevens gaan naar maximaal drie bedrijven, zodat zij u over deze {caravan ? "caravan" : "camper"} kunnen bellen of mailen. U krijgt van ons geen reclame.</p>
            {inp("naam", "Naam", { ac: "name" })}
            {inp("telefoon", "Telefoonnummer", { type: "tel", ac: "tel", mode: "tel" })}
            {inp("email", "E-mailadres", { type: "email", ac: "email", mode: "email" })}
            <div className="grid gap-4 sm:grid-cols-2 sm:gap-3">
              {inp("plaats", "Plaats (hoeft niet)", { ac: "address-level2" })}
              <Rij id="a-provincie" label="Provincie" fout={fout.provincie}>
                <select id="a-provincie" className="veld" value={v.provincie} onChange={(e) => zet("provincie", e.target.value)} aria-invalid={!!fout.provincie}>
                  <option value="">Kies</option>{PROVINCIES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </Rij>
            </div>
            <div>
              <div className="flex items-start gap-3 py-1">
                <input id="a-delen" type="checkbox" checked={delen} onChange={(e) => { setDelen(e.target.checked); wis("delen"); }} className="mt-0.5 size-7 shrink-0 accent-blauw" aria-invalid={!!fout.delen} />
                <label htmlFor="a-delen" className="leading-snug">Ik ga akkoord met de <a href="/algemene-voorwaarden" target="_blank" className="underline">algemene voorwaarden</a> en de <a href="/privacyverklaring" target="_blank" className="underline">privacyverklaring</a>.</label>
              </div>
              {fout.delen && <p role="alert" className="mt-1 text-base font-semibold text-fout">{fout.delen}</p>}
            </div>
          </div>

          <div className="mt-5 flex gap-2">
            {stap > 0 && <button type="button" onClick={() => ga(stap - 1)} className="min-h-12 rounded-md border-2 border-blauw px-4 font-kop font-bold text-blauw hover:bg-nevel">Terug</button>}
            <button type="submit" disabled={bezig} className="knop flex-1 text-lg">{stap === 0 ? "Verder met aanmelden" : stap === 1 ? (fotovraag && !fotos.length ? "Verder zonder foto's" : "Verder") : bezig ? "Bezig met versturen" : "Aanvraag versturen"}</button>
          </div>
          {mislukt && <p role="alert" className="mt-3 font-semibold text-fout">Versturen is niet gelukt. Uw gegevens staan er nog. Probeer het over een paar minuten nog een keer.</p>}
          <p className="mt-3 text-center text-base text-zacht">{stap === 0 ? "Gratis, en alleen erkende bedrijven" : "Gratis en zonder verplichting"}</p>
        </>
      )}
    </form>
  );
}
