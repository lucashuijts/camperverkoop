import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import paginas from "./src/generated/paden.json" with { type: "json" };

// Elke pagina wordt vooraf als HTML gemaakt in dist/client. Er is geen server nodig.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  plugins: [
    tailwindcss(),
    tanstackStart({
      pages: paginas.map((path) => ({ path })),
      prerender: { enabled: true, crawlLinks: false, failOnError: true, autoSubfolderIndex: false, filter: (p) => p.path === "/" || !p.path.endsWith("/") },
    }),
    react(),
  ],
});
