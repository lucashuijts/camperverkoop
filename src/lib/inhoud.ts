import paginas from "@/generated/paginas.json";
import blogs from "@/generated/blogs.json";
import type { Vraag } from "./site";

export type PaginaKort = { slug: string; titel: string; menu: string; groep: string };
export type Pagina = PaginaKort & {
  googletitel: string; omschrijving: string; intro: string; html: string; faq: Vraag[];
  beeld?: string; foto?: string; fototekst?: string; formulier?: string; soort?: string;
};
export type BlogKort = { slug: string; titel: string; omschrijving: string; datum: string; onderwerp: string; minuten: number };
export type Blog = BlogKort & { html: string; faq: Vraag[] };

export const PAGINAS = paginas as PaginaKort[];
export const BLOGS = blogs as BlogKort[];
export const groep = (g: string) => PAGINAS.filter((p) => p.groep === g);

const p = import.meta.glob("../generated/paginas/*.json", { import: "default" }) as Record<string, () => Promise<Pagina>>;
const b = import.meta.glob("../generated/blog/*.json", { import: "default" }) as Record<string, () => Promise<Blog>>;
export const laadPagina = async (slug: string) => (await p[`../generated/paginas/${slug}.json`]?.()) ?? null;
export const laadBlog = async (slug: string) => (await b[`../generated/blog/${slug}.json`]?.()) ?? null;
