import { createFileRoute } from "@tanstack/react-router";
import { Welcome } from "@/components/fitflow";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FitFlow — Train. Track. Thrive." },
      {
        name: "description",
        content:
          "A stronger you starts here. Create a personal workout, track every set, and build your momentum.",
      },
      { property: "og:title", content: "FitFlow — Train. Track. Thrive." },
      {
        property: "og:description",
        content:
          "A stronger you starts here. Create a personal workout, track every set, and build your momentum.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Welcome,
});
