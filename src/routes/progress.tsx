import { createFileRoute } from "@tanstack/react-router";
import { Progress } from "@/components/fitflow";
export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Your Progress — FitFlow" },
      {
        name: "description",
        content: "Celebrate completed workouts, training volume and your fitness journey.",
      },
      { property: "og:title", content: "Your Progress — FitFlow" },
      {
        property: "og:description",
        content: "Celebrate completed workouts, training volume and your fitness journey.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Progress,
});
