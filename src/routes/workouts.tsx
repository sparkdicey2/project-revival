import { createFileRoute } from "@tanstack/react-router";
import { Workouts } from "@/components/fitflow";
export const Route = createFileRoute("/workouts")({
  head: () => ({
    meta: [
      { title: "Today’s Workout — FitFlow" },
      {
        name: "description",
        content: "See your personalized exercise queue and completed and pending sets.",
      },
      { property: "og:title", content: "Today’s Workout — FitFlow" },
      {
        property: "og:description",
        content: "See your personalized exercise queue and completed and pending sets.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Workouts,
});
