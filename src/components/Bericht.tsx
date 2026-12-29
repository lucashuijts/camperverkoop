import { useState, type FormEvent } from "react";
import { verstuurFormulier } from "@/lib/site";

// Eenvoudig formulier voor contact en voor bedrijven die aanvragen willen ontvangen.
export const Bericht = ({ bedrijf = false }: { bedrijf?: boolean }) => (
  <div className="contents" data-eiland="bericht" data-props={JSON.stringify({ bedrijf })}><BerichtFormulier bedrijf={bedrijf} /></div>
);

export function BerichtFormulier({ bedrijf = false }: { bedrijf?: boolean }) {
  const [staat, setStaat] = useState<"open" | "bezig" | "klaar" | "fout">("open");
  async function verstuur(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (staat === "bezig") return;
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setStaat("bezig");
    try {
      await verstuurFormulier(bedrijf ? "bedrijf" : "contact", { subject: bedrijf ? `Bedrijf wil aanvragen ontvangen: ${data.bedrijfsnaam}` : `Contact: ${data.naam}`, ...data });
      setStaat("klaar");
    } catch { setStaat("fout"); }
  }
  if (staat === "klaar") return <div className="rounded-lg border-2 border-blauw p-6"><h2 className="text-xl">Uw bericht is verstuurd</h2><p className="mt-2">We reageren per mail of telefoon.</p></div>;
  const rij = (naam: string, label: string, type = "text", ac = "off") => (
    <div><label className="mb-1 block font-semibold text-blauw" htmlFor={`b-${naam}`}>{label}</label><input id={`b-${naam}`} name={naam} type={type} autoComplete={ac} required className="veld" /></div>
  );
  return (
    <form id="aanvraag" onSubmit={verstuur} className="scroll-mt-20 space-y-4 rounded-lg border-2 border-blauw bg-white p-5 sm:p-6">
      <h2 className="text-xl">{bedrijf ? "Aanvragen ontvangen" : "Stuur een bericht"}</h2>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      {bedrijf && rij("bedrijfsnaam", "Bedrijfsnaam", "text", "organization")}
      {rij("naam", bedrijf ? "Contactpersoon" : "Naam", "text", "name")}
      {rij("telefoon", "Telefoonnummer", "tel", "tel")}
      {rij("email", "E-mailadres", "email", "email")}
      {bedrijf && rij("regio", "In welke provincies koopt u in?")}
      <div><label className="mb-1 block font-semibold text-blauw" htmlFor="b-bericht">{bedrijf ? "Wat zoekt u?" : "Bericht"}</label>
        <textarea id="b-bericht" name="bericht" rows={4} required className="veld" placeholder={bedrijf ? "Bijv. buscampers vanaf 2012, of juist oudere campers" : ""} /></div>
      <button className="knop w-full" disabled={staat === "bezig"}>{staat === "bezig" ? "Bezig met versturen" : "Bericht versturen"}</button>
      {staat === "fout" && <p role="alert" className="font-semibold text-fout">Versturen is niet gelukt. Probeer het over een paar minuten nog een keer.</p>}
    </form>
  );
}
