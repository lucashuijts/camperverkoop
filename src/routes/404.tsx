import { createFileRoute } from "@tanstack/react-router";
import { NietGevonden } from "@/components/NietGevonden";
export const Route = createFileRoute("/404")({
  head: () => ({ meta: [{ title: "Pagina niet gevonden | Camperverkoop.nl" }, { name: "robots", content: "noindex" }] }),
  component: NietGevonden,
});
