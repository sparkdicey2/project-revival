import { createFileRoute } from "@tanstack/react-router";
import { SaveProfile } from "@/components/fitflow";
export const Route = createFileRoute("/save")({
  head: () => ({
    meta: [
      { title: "Save Your Progress — FitFlow" },
      {
        name: "description",
        content:
          "Create your private FitFlow account and keep your workouts and progress together.",
      },
      { property: "og:title", content: "Save Your Progress — FitFlow" },
      {
        property: "og:description",
        content:
          "Create your private FitFlow account and keep your workouts and progress together.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SaveProfile,
});
