// Eigen zijaanzichten van de vijf types. Alles wordt als SVG in de pagina gezet.
export type Type = "integraal" | "half-integraal" | "alkoof" | "buscamper" | "caravan";
const BLAUW = "#16305C", GEEL = "#FFC917", GLAS = "#9FC3D9", RAND = "#16305C";

const VORM: Record<Type, string> = {
  integraal: "M22 48Q22 36 34 36H238Q256 36 266 50L287 88Q293 98 293 110V132H22Z",
  "half-integraal": "M22 50Q22 40 32 40H190Q212 40 226 56L247 83L280 92Q293 96 293 110V132H22Z",
  alkoof: "M22 42Q22 32 32 32H238Q254 32 254 48V56Q254 68 241 69L233 70L249 87L281 95Q293 98 293 111V132H22Z",
  buscamper: "M26 66Q27 52 42 52H200Q218 52 229 64L248 86L281 94Q293 97 293 110V132H26Z",
  caravan: "M36 62Q38 38 62 38H214Q236 38 242 58L256 108Q260 132 244 132H46Q36 132 36 120Z",
};
const RAMEN: Record<Type, string[]> = {
  integraal: ["M42 56h46v26H42z", "M150 56h34v26h-34z", "M214 54h26q8 0 12 7l14 27h-52z"],
  "half-integraal": ["M42 58h46v24H42z", "M142 58h32v24h-32z", "M204 62h8q6 0 10 5l14 18h-32z"],
  alkoof: ["M42 54h46v26H42z", "M140 54h34v26h-34z", "M198 41h34v15h-34z", "M204 74h20l12 14h-32z"],
  buscamper: ["M44 64h42v20H44z", "M132 64h40v20h-40z", "M194 64h12q6 0 10 5l14 17h-36z"],
  caravan: ["M54 58h50v28H54z", "M184 58h32q6 0 8 6l6 22h-46z"],
};
const DEUR: Record<Type, number> = { integraal: 102, "half-integraal": 100, alkoof: 100, buscamper: 96, caravan: 126 };
const NAAM: Record<Type, string> = { integraal: "integraalcamper", "half-integraal": "half-integraalcamper", alkoof: "alkoofcamper", buscamper: "buscamper", caravan: "caravan" };

export const isType = (s?: string): s is Type => !!s && s in VORM;

export function Voertuig({ type, className }: { type: Type; className?: string }) {
  const id = `v-${type}`;
  const top = type === "buscamper" ? 52 : 40;
  const d = DEUR[type];
  const wielen = type === "caravan" ? [142] : [72, 246];
  return (
    <svg viewBox="0 0 320 156" className={className} role="img" aria-label={`Tekening van een ${NAAM[type]}`}>
      <clipPath id={id}><path d={VORM[type]} /></clipPath>
      {type === "caravan" && <g stroke={RAND} strokeWidth="4" strokeLinecap="round"><path d="M246 130H302M288 130v14" /><circle cx="288" cy="146" r="4" fill={RAND} stroke="none" /></g>}
      <path d={VORM[type]} fill="#fff" />
      <g clipPath={`url(#${id})`}>
        <path d="M0 98H320V108H0z" fill={BLAUW} /><path d="M0 111H320V115H0z" fill={GEEL} />
        <path d="M0 122H320V140H0z" fill="#DCE6EE" />
        <path d="M18 100h9v18h-9z" fill="#C8362B" />
      </g>
      <rect x={d} y={top + 12} width="28" height={132 - top - 14} rx="5" fill="#fff" stroke={RAND} strokeWidth="2" />
      <rect x={d + 6} y={top + 20} width="16" height="18" rx="3" fill={GLAS} />
      <circle cx={d + 23} cy={96} r="2" fill={RAND} />
      {RAMEN[type].map((r) => <path key={r} d={r} fill={GLAS} stroke={RAND} strokeWidth="2" strokeLinejoin="round" />)}
      <path d={VORM[type]} fill="none" stroke={RAND} strokeWidth="3" strokeLinejoin="round" />
      {type !== "caravan" && <path d="M283 104q8 1 9 8h-11z" fill={GEEL} stroke={RAND} strokeWidth="1.500" />}
      {wielen.map((x) => (
        <g key={x}><path d={`M${x - 21} 133.5a21 21 0 0 1 42 0z`} fill="#fff" /><path d={`M${x - 21} 132a21 21 0 0 1 42 0`} fill="none" stroke={RAND} strokeWidth="3" />
          <circle cx={x} cy="134" r="16" fill={RAND} /><circle cx={x} cy="134" r="7" fill="#DCE6EE" /></g>
      ))}
    </svg>
  );
}
