import press from "@/assets/press.asset.json";
import incline from "@/assets/incline.asset.json";
import skull from "@/assets/skull.asset.json";
import extension from "@/assets/extension.asset.json";
import row from "@/assets/row.asset.json";
import landmine from "@/assets/landmine.asset.json";
import pushup from "@/assets/pushup.asset.json";
import pressMotion from "@/assets/press-motion.gif.asset.json";
import pressPoster from "@/assets/press-poster.png.asset.json";
import inclineMotion from "@/assets/incline-motion.gif.asset.json";
import inclinePoster from "@/assets/incline-poster.png.asset.json";
import skullMotion from "@/assets/skull-motion.gif.asset.json";
import skullPoster from "@/assets/skull-poster.png.asset.json";
import extensionMotion from "@/assets/extension-motion.gif.asset.json";
import extensionPoster from "@/assets/extension-poster.png.asset.json";
import rowMotion from "@/assets/row-motion.gif.asset.json";
import rowPoster from "@/assets/row-poster.png.asset.json";
import pushupMotion from "@/assets/pushup-motion.gif.asset.json";
import pushupPoster from "@/assets/pushup-poster.png.asset.json";
import landmineMotion from "@/assets/landmine-motion.gif.asset.json";
import landminePoster from "@/assets/landmine-poster.png.asset.json";
// Developer-only media configuration. Replace GIF + matching first-frame poster together.
// A null gifUrl deliberately keeps a static demo until a correct animation is supplied.
export const exerciseMedia: Record<string, { gifUrl: string | null; posterUrl: string }> = {
  press: { gifUrl: pressMotion.url, posterUrl: pressPoster.url },
  incline: { gifUrl: inclineMotion.url, posterUrl: inclinePoster.url },
  skull: { gifUrl: skullMotion.url, posterUrl: skullPoster.url },
  extension: { gifUrl: extensionMotion.url, posterUrl: extensionPoster.url },
  row: { gifUrl: rowMotion.url, posterUrl: rowPoster.url },
  pushup: { gifUrl: pushupMotion.url, posterUrl: pushupPoster.url },
  landmine: { gifUrl: landmineMotion.url, posterUrl: landminePoster.url },
};
export type Equipment = "barbell" | "dumbbell" | "landmine" | "bodyweight";
export type WorkoutEnvironment = "home" | "gym" | "both";
export const workoutEnvironments = [
  { id: "home", label: "Home workout", detail: "No equipment needed" },
  { id: "gym", label: "Gym workout", detail: "Barbells, dumbbells & equipment" },
  { id: "both", label: "Both", detail: "Home & gym — all exercises" },
] as const;
export interface Exercise {
  id: string;
  name: string;
  equipment: Equipment;
  weight: number;
  reps: number;
  met: number;
  cue: string;
  tip: string;
  image: string;
  posterUrl: string;
  gifUrl: string | null;
  fallbackImageUrl: string;
}
const definitions = [
  {
    id: "press",
    name: "Barbell Overhead Press",
    equipment: "barbell",
    weight: 30,
    reps: 12,
    met: 6,
    cue: "Press overhead, keeping your ribs down and core engaged.",
    tip: "Keep your wrists stacked above your elbows. Avoid arching your lower back.",
    image: press.url,
  },
  {
    id: "incline",
    name: "Incline Barbell Bench Press",
    equipment: "barbell",
    weight: 40,
    reps: 10,
    met: 6,
    cue: "Lower with control and press upward over your upper chest.",
    tip: "Keep your shoulder blades together and your feet planted on the floor.",
    image: incline.url,
  },
  {
    id: "skull",
    name: "Barbell Skull Crushers",
    equipment: "barbell",
    weight: 20,
    reps: 12,
    met: 3.5,
    cue: "Bend at the elbows, then extend without moving your upper arms.",
    tip: "Keep your elbows pointing up. Use a controlled, comfortable range of motion.",
    image: skull.url,
  },
  {
    id: "extension",
    name: "Seated Overhead Dumbbell Extension",
    equipment: "dumbbell",
    weight: 12,
    reps: 12,
    met: 3.5,
    cue: "Lower behind your head and extend your arms with control.",
    tip: "Keep your elbows close and your back supported.",
    image: extension.url,
  },
  {
    id: "row",
    name: "Single-Arm Dumbbell Row",
    equipment: "dumbbell",
    weight: 16,
    reps: 12,
    met: 5,
    cue: "Pull toward your hip, keeping your back neutral.",
    tip: "Lead with your elbow and avoid twisting your torso. Train both sides evenly.",
    image: row.url,
  },
  {
    id: "landmine",
    name: "Landmine / T-Bar Row",
    equipment: "landmine",
    weight: 35,
    reps: 12,
    met: 6,
    cue: "Hinge at your hips and pull toward your lower chest.",
    tip: "Brace your core and keep your spine neutral through every rep.",
    image: landmine.url,
  },
  {
    id: "pushup",
    name: "Push-Ups",
    equipment: "bodyweight",
    weight: 0,
    reps: 15,
    met: 3.8,
    cue: "Keep your back straight and lower until your chest nearly touches the floor.",
    tip: "Engage your core and avoid sagging. Keep your body in one straight line.",
    image: pushup.url,
  },
];
export const exercises: Exercise[] = definitions.map((exercise) => {
  const media = exerciseMedia[exercise.id];
  return {
    ...exercise,
    equipment: exercise.equipment as Equipment,
    fallbackImageUrl: exercise.image,
    image: media?.posterUrl ?? exercise.image,
    posterUrl: media?.posterUrl ?? exercise.image,
    gifUrl: media?.gifUrl ?? null,
  };
});
export const getExercise = (id: string) => exercises.find((e) => e.id === id) ?? exercises[0]!;
export const availableExercises = (environment: WorkoutEnvironment = "both") =>
  exercises.filter((e) => environment === "both" || (environment === "home" ? e.equipment === "bodyweight" : e.equipment !== "bodyweight"));
export const eligibleExerciseIds = (ids: string[], environment: WorkoutEnvironment = "both") =>
  ids.filter((id) => availableExercises(environment).some((e) => e.id === id));
