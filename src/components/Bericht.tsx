import { useState, type FormEvent } from "react";
import { EMAIL, FORM_AJAX } from "@/lib/site";

// Eenvoudig formulier voor contact en voor bedrijven die aanvragen willen ontvangen.
export function Bericht({ bedrijf = false }: { bedrijf?: boolean }) {
  const [staat, setStaat] = useState<"open" | "bezig" | "klaar" | "fout">("open");
  async function verstuur(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (staat === "bezig") return;
    const data = Object.fromEntries(new FormData(e.currentTarget));
    if (data._honey) return;
    setStaat("bezig");
    try {
      const r = await fetch(FORM_AJAX, {
        method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ _subject: bedrijf ? `Bedrijf wil aanvragen ontvangen: ${data["Bedrijfsnaam"]}` : `Contact: ${data["Naam"]}`, _template: "table", _captcha: "false", ...data }),
      });
      const j = (await r.json().catch(() => null)) as { success?: unknown } | null;
      setStaat(r.ok && String(j?.success) === "true" ? "klaar" : "fout");
    } catch { setStaat("fout"); }
  }
  if (staat === "klaar") return <div className="rounded-lg border-2 border-blauw p-6"><h2 className="text-xl">Uw bericht is verstuurd</h2><p className="mt-2">We reageren per mail of telefoon.</p></div>;
  const rij = (naam: string, label: string, type = "text", ac = "off") => (
    <div><label className="mb-1 block font-semibold text-blauw" htmlFor={`b-${naam}`}>{label}</label><input id={`b-${naam}`} name={naam} type={type} autoComplete={ac} required className="veld" /></div>
  );
  return (
    <form id="aanvraag" onSubmit={verstuur} className="scroll-mt-20 space-y-4 rounded-lg border-2 border-blauw bg-white p-5 sm:p-6">
      <h2 className="text-xl">{bedrijf ? "Aanvragen ontvangen" : "Stuur een bericht"}</h2>
      <input type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {bedrijf && rij("Bedrijfsnaam", "Bedrijfsnaam", "text", "organization")}
      {rij("Naam", bedrijf ? "Contactpersoon" : "Naam", "text", "name")}
      {rij("Telefoon", "Telefoonnummer", "tel", "tel")}
      {rij("email", "E-mailadres", "email", "email")}
      {bedrijf && rij("Regio", "In welke provincies koopt u in?")}
      <div><label className="mb-1 block font-semibold text-blauw" htmlFor="b-Bericht">{bedrijf ? "Wat zoekt u?" : "Bericht"}</label>
        <textarea id="b-Bericht" name="Bericht" rows={4} required className="veld" placeholder={bedrijf ? "Bijv. buscampers vanaf 2012, of juist oudere campers" : ""} /></div>
      <button className="knop w-full" disabled={staat === "bezig"}>{staat === "bezig" ? "Bezig met versturen" : "Bericht versturen"}</button>
      {staat === "fout" && <p role="alert" className="font-semibold text-fout">Versturen is niet gelukt. Mail ons op <a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>}
    </form>
  );
}
