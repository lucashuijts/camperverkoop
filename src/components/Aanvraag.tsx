import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { FORM_ADRES, PROVINCIES, EMAIL } from "@/lib/site";
import { metStreepjes, schoon, zoekKenteken } from "@/lib/kenteken";

// Aanvraagformulier in drie stappen met een bedankstap. De aanvraag gaat via een
// verborgen frame naar FormSubmit, dat hem met foto's als mail doorstuurt.
const MAX_BYTES = 9.5 * 1024 * 1024;
const LEEG = {
  soort: "Camper", kenteken: "", merk: "", bouwjaar: "", km: "", staat: "", prijs: "", opmerking: "",
  naam: "", telefoon: "", email: "", plaats: "", provincie: "",
};
type Velden = typeof LEEG;
type Sleutel = keyof Velden | "delen" | "fotos";
type Fouten = Partial<Record<Sleutel, string>>;
const STATEN = ["Goed onderhouden", "Gebruikssporen", "Schade, vocht of defect", "Weet ik niet"];
const STAPPEN = ["Voertuig", "Staat en prijs", "Uw gegevens"];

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
      {hulp && !fout && <p id={`${id}-hulp`} className="mt-1 text-sm text-zacht">{hulp}</p>}
      {fout && <p id={`${id}-fout`} role="alert" className="mt-1 text-sm font-semibold text-fout">{fout}</p>}
    </div>
  );
}

export function Aanvraag({ soort = "Camper" }: { soort?: string }) {
  const [stap, setStap] = useState(0);
  const [v, setV] = useState<Velden>({ ...LEEG, soort });
  const [delen, setDelen] = useState(false);
  const [fotos, setFotos] = useState<File[]>([]);
  const [fout, setFout] = useState<Fouten>({});
  const [rdw, setRdw] = useState("");
  const [bezig, setBezig] = useState(false);
  const verzonden = useRef(false);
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
    }, 350);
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
    if (s === 1 && !v.staat) f.staat = "Kies de staat van uw voertuig";
    if (s === 1 && fotos.reduce((t, x) => t + x.size, 0) > MAX_BYTES) f.fotos = "De foto's zijn samen te groot. Haal er een paar weg.";
    if (s === 2) {
      if (v.naam.trim().length < 2) f.naam = "Vul uw naam in";
      if (v.telefoon.replace(/\D/g, "").length < 10) f.telefoon = "Vul een telefoonnummer van 10 cijfers in";
      if (!/^\S+@\S+\.\S{2,}$/.test(v.email.trim())) f.email = "Vul een geldig e-mailadres in";
      if (v.plaats.trim().length < 2) f.plaats = "Vul de plaats in";
      if (!v.provincie) f.provincie = "Kies de provincie";
      if (!delen) f.delen = "Zonder uw toestemming mogen we de aanvraag niet doorsturen";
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

  function verstuur(e: FormEvent<HTMLFormElement>) {
    if (verzonden.current) { e.preventDefault(); return; }
    const f = controleer(stap);
    if (Object.keys(f).length) { e.preventDefault(); naarFout(f); return; }
    if (stap < 2) { e.preventDefault(); ga(stap + 1); return; }
    const el = e.currentTarget;
    try {
      fotos.forEach((foto, i) => {
        const dt = new DataTransfer(); dt.items.add(foto);
        const inp = document.createElement("input");
        inp.type = "file"; inp.name = `Foto ${i + 1}`; inp.hidden = true; inp.files = dt.files;
        el.appendChild(inp);
      });
    } catch { /* oudere browser: de aanvraag gaat zonder foto's mee */ }
    verzonden.current = true;
    setBezig(true);
    // Eerst het formulier laten versturen, daarna pas het scherm wisselen.
    setTimeout(() => ga(3), 0);
  }

  const inp = (k: keyof Velden, label: string, o: { type?: string; ph?: string; ac?: string; mode?: "numeric" | "tel" | "email"; hulp?: string } = {}) => (
    <Rij id={`a-${k}`} label={label} fout={fout[k]} hulp={o.hulp}>
      <input id={`a-${k}`} className="veld" type={o.type ?? "text"} inputMode={o.mode} placeholder={o.ph} autoComplete={o.ac ?? "off"} value={v[k]}
        onChange={(e) => zet(k, e.target.value)} aria-invalid={!!fout[k]} aria-describedby={fout[k] ? `a-${k}-fout` : o.hulp ? `a-${k}-hulp` : undefined} />
    </Rij>
  );

  const post: [string, string][] = [
    ["_subject", `Aanvraag ${v.soort.toLowerCase()}: ${v.merk} uit ${v.bouwjaar}, ${v.provincie}`], ["_template", "table"], ["_captcha", "false"],
    ["Soort", v.soort], ["Kenteken", metStreepjes(v.kenteken) || "niet ingevuld"], ["Merk en model", v.merk], ["Bouwjaar", v.bouwjaar],
    ["Groep", oud ? "Voor 2012" : "Vanaf 2012"], ["Kilometerstand", caravan ? "n.v.t." : v.km || "niet ingevuld"], ["Staat", v.staat],
    ["Richtprijs", v.prijs || "niet ingevuld"], ["Opmerking", v.opmerking || "geen"], ["Naam", v.naam], ["Telefoon", v.telefoon], ["email", v.email],
    ["Plaats", v.plaats], ["Provincie", v.provincie], ["Toestemming delen met maximaal drie bedrijven", delen ? "Ja" : "Nee"],
  ];

  return (
    <form ref={form} id="aanvraag" onSubmit={verstuur} action={FORM_ADRES} method="POST" encType="multipart/form-data" target="verzendframe" noValidate
      className="w-full scroll-mt-20 rounded-lg border-2 border-blauw bg-white p-5 sm:p-6">
      {post.map(([n, w]) => <input key={n} type="hidden" name={n} value={w} />)}
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <iframe name="verzendframe" title="Verzending" className="hidden" onLoad={() => { if (verzonden.current) setBezig(false); }} />

      {stap === 3 ? (
        <div aria-live="polite">
          <h2 data-stapkop tabIndex={-1} className="text-2xl outline-none">Bedankt, uw aanvraag is verstuurd</h2>
          {bezig && <p className="mt-3 rounded bg-lucht p-3">Uw gegevens worden nog verzonden. Laat deze pagina even open.</p>}
          <ol className="mt-4 list-decimal space-y-2 pl-5">
            <li>We lezen uw aanvraag na en zoeken bedrijven die {caravan ? "zo'n caravan" : "zo'n camper"} inkopen.</li>
            <li>Maximaal drie bedrijven krijgen uw gegevens. Is er interesse, dan bellen of mailen zij u zelf.</li>
            <li>U beslist of u op een bod ingaat. U zit nergens aan vast.</li>
          </ol>
          <p className="mt-4 text-zacht">Klopt er iets niet of wilt u de aanvraag intrekken? Mail naar <a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>
        </div>
      ) : (
        <>
          <div className="flex items-baseline justify-between gap-3">
            <h2 data-stapkop tabIndex={-1} className="text-xl outline-none">{stap === 0 ? "Wat wilt u verkopen?" : STAPPEN[stap]}</h2>
            <span className="shrink-0 text-sm text-zacht">Stap {stap + 1} van 3</span>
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
                <span className="flex w-9 shrink-0 items-end justify-center bg-[#0b3c9d] pb-1.5 font-kop text-sm font-bold text-white" aria-hidden>NL</span>
                <input id="a-kenteken" value={v.kenteken} placeholder="AB-123-C" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={9}
                  onChange={(e) => { const w = e.target.value.toUpperCase(); zet("kenteken", schoon(w).length === 6 ? metStreepjes(w) : w); }}
                  aria-invalid={!!fout.kenteken} aria-describedby="a-rdw"
                  className="w-full min-w-0 bg-transparent px-2 pt-1 text-center font-kop text-3xl font-extrabold tracking-wide text-black outline-none placeholder:text-black/35" />
              </div>
              <p id="a-rdw" aria-live="polite" className={`mt-1 text-sm ${fout.kenteken ? "font-semibold text-fout" : "text-zacht"}`}>{fout.kenteken ?? (rdw || "Met het kenteken vullen we merk en bouwjaar voor u in.")}</p>
            </div>
            <div className="grid grid-cols-[1fr_7rem] gap-3">
              {inp("merk", "Merk en model", { ph: caravan ? "Bijv. Knaus Sport 450" : "Bijv. Hymer B 544" })}
              {inp("bouwjaar", "Bouwjaar", { ph: "2014", mode: "numeric" })}
            </div>
            {!caravan && /^(fiat|ford|peugeot|citro|renault|mercedes|volkswagen|iveco|man)/i.test(v.merk) && (
              <p className="text-sm text-zacht">Staat hier alleen het merk van het onderstel? Zet dan het campermerk erbij, bijvoorbeeld Dethleffs.</p>
            )}
          </div>

          <div className={stap === 1 ? "mt-5 space-y-4" : "hidden"}>
            <Rij id="a-staat" label="In welke staat is hij?" fout={fout.staat}>
              <select id="a-staat" className="veld" value={v.staat} onChange={(e) => zet("staat", e.target.value)} aria-invalid={!!fout.staat}>
                <option value="">Maak een keuze</option>{STATEN.map((s) => <option key={s}>{s}</option>)}
              </select>
            </Rij>
            <div className={caravan ? "" : "grid grid-cols-2 gap-3"}>
              {!caravan && inp("km", "Kilometerstand", { ph: "Bijv. 95.000", mode: "numeric" })}
              {inp("prijs", "Richtprijs in euro", { ph: "Bijv. 25.000", mode: "numeric" })}
            </div>
            <p className="text-sm text-zacht">Een richtprijs is niet verplicht. Het helpt een bedrijf wel om te zien of uw verwachting past.</p>
            <Rij id="a-opmerking" label="Bijzonderheden">
              <textarea id="a-opmerking" rows={3} className="veld" value={v.opmerking} onChange={(e) => zet("opmerking", e.target.value)} placeholder="Bijv. indeling, onderhoud, schade of opties" />
            </Rij>
            <div>
              <span className="mb-1 block font-semibold text-blauw">Foto's</span>
              {fotos.length > 0 && <ul className="mb-2 space-y-1">{fotos.map((f, i) => (
                <li key={f.name + i} className="flex items-center gap-2 rounded bg-nevel px-3 py-1 text-sm"><span className="min-w-0 flex-1 truncate">{f.name}</span>
                  <button type="button" className="min-h-8 px-2 font-semibold underline" onClick={() => { setFotos((p) => p.filter((_, j) => j !== i)); wis("fotos"); }} aria-label={`${f.name} verwijderen`}>Verwijder</button></li>
              ))}</ul>}
              <label className="flex min-h-12 cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-lijn px-3 text-center font-semibold text-blauw hover:border-blauw has-focus-visible:border-blauw">
                {fotos.length ? "Nog een foto toevoegen" : "Foto's kiezen, maximaal 8"}
                <input id="a-fotos" type="file" accept="image/*" multiple className="sr-only" onChange={async (e) => {
                  const nieuw = await Promise.all(Array.from(e.target.files ?? []).slice(0, 8).map(verklein));
                  setFotos((p) => [...p, ...nieuw].slice(0, 8)); wis("fotos");
                }} onClick={(e) => { e.currentTarget.value = ""; }} />
              </label>
              {fout.fotos && <p role="alert" className="mt-1 text-sm font-semibold text-fout">{fout.fotos}</p>}
            </div>
          </div>

          <div className={stap === 2 ? "mt-5 space-y-4" : "hidden"}>
            {inp("naam", "Naam", { ac: "name" })}
            {inp("telefoon", "Telefoonnummer", { type: "tel", ac: "tel", mode: "tel" })}
            {inp("email", "E-mailadres", { type: "email", ac: "email", mode: "email" })}
            <div className="grid grid-cols-2 gap-3">
              {inp("plaats", "Plaats", { ac: "address-level2" })}
              <Rij id="a-provincie" label="Provincie" fout={fout.provincie}>
                <select id="a-provincie" className="veld" value={v.provincie} onChange={(e) => zet("provincie", e.target.value)} aria-invalid={!!fout.provincie}>
                  <option value="">Kies</option>{PROVINCIES.map((p) => <option key={p}>{p}</option>)}
                </select>
              </Rij>
            </div>
            <div>
              <div className="flex items-start gap-3">
                <input id="a-delen" type="checkbox" checked={delen} onChange={(e) => { setDelen(e.target.checked); wis("delen"); }} className="mt-1 size-5 shrink-0 accent-blauw" aria-invalid={!!fout.delen} />
                <label htmlFor="a-delen" className="text-sm leading-snug">Camperverkoop.nl mag deze aanvraag delen met maximaal drie camper- of caravanbedrijven, die mij hierover mogen bellen of mailen. Ik heb de <a href="/privacyverklaring" target="_blank" className="underline">privacyverklaring</a> en de <a href="/algemene-voorwaarden" target="_blank" className="underline">voorwaarden</a> gelezen.</label>
              </div>
              {fout.delen && <p role="alert" className="mt-1 text-sm font-semibold text-fout">{fout.delen}</p>}
            </div>
          </div>

          <div className="mt-5 flex gap-2">
            {stap > 0 && <button type="button" onClick={() => ga(stap - 1)} className="min-h-12 rounded-md border-2 border-blauw px-4 font-kop font-bold text-blauw hover:bg-nevel">Terug</button>}
            <button type="submit" className="knop flex-1 text-lg">{stap === 2 ? "Aanvraag versturen" : "Volgende"}</button>
          </div>
          <p className="mt-3 text-center text-sm text-zacht">Gratis en zonder verplichting</p>
        </>
      )}
    </form>
  );
}
