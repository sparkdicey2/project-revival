import { createFileRoute } from "@tanstack/react-router";
import { Home } from "@/components/fitflow";
export const Route = createFileRoute("/home")({
  head: () => ({
    meta: [
      { title: "Your Workout — FitFlow" },
      {
        name: "description",
        content: "Train with an interleaved workout, accurate timers and adaptive repetitions.",
      },
      { property: "og:title", content: "Your Workout — FitFlow" },
      {
        property: "og:description",
        content: "Train with an interleaved workout, accurate timers and adaptive repetitions.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});
