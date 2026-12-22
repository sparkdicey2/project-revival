import { createFileRoute } from "@tanstack/react-router";
import { Baselines } from "@/components/fitflow";
export const Route = createFileRoute("/baseline")({
  head: () => ({
    meta: [
      { title: "Set Reps & Weights — FitFlow" },
      {
        name: "description",
        content:
          "Set your strength level, baseline repetitions and weights for a workout that fits you.",
      },
      { property: "og:title", content: "Set Reps & Weights — FitFlow" },
      {
        property: "og:description",
        content:
          "Set your strength level, baseline repetitions and weights for a workout that fits you.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Baselines,
});
