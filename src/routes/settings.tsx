import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "@/components/fitflow";
export const Route = createFileRoute("/settings")({
  head: () => ({
    meta: [
      { title: "Settings — FitFlow" },
      {
        name: "description",
        content: "Personalize your profile, workouts, theme and full-screen fitness experience.",
      },
      { property: "og:title", content: "Settings — FitFlow" },
      {
        property: "og:description",
        content: "Personalize your profile, workouts, theme and full-screen fitness experience.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Settings,
});
