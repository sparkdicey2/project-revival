import { createFileRoute } from "@tanstack/react-router";
import { WorkoutEnvironment } from "@/components/fitflow";

export const Route = createFileRoute("/environment")({
  head: () => ({ meta: [
    { title: "Where You Train — FitFlow" },
    { name: "description", content: "Choose home workouts, gym workouts, or both to find exercises that fit your equipment." },
    { property: "og:title", content: "Where You Train — FitFlow" },
    { property: "og:description", content: "Choose home workouts, gym workouts, or both to find exercises that fit your equipment." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: WorkoutEnvironment,
});