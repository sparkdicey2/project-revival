import { createFileRoute } from "@tanstack/react-router";
import { SelectWorkouts } from "@/components/fitflow";
export const Route = createFileRoute("/select")({
  head: () => ({
    meta: [
      { title: "Select Your Workouts — FitFlow" },
      {
        name: "description",
        content: "Choose the exercises available to you and create a personalized fitness routine.",
      },
      { property: "og:title", content: "Select Your Workouts — FitFlow" },
      {
        property: "og:description",
        content: "Choose the exercises available to you and create a personalized fitness routine.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SelectWorkouts,
});
