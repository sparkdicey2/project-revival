import { mediaUrl } from "@/lib/mediaUrl";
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
  press: { gifUrl: mediaUrl(pressMotion.url), posterUrl: mediaUrl(pressPoster.url) },
  incline: { gifUrl: mediaUrl(inclineMotion.url), posterUrl: mediaUrl(inclinePoster.url) },
  skull: { gifUrl: mediaUrl(skullMotion.url), posterUrl: mediaUrl(skullPoster.url) },
  extension: { gifUrl: mediaUrl(extensionMotion.url), posterUrl: mediaUrl(extensionPoster.url) },
  row: { gifUrl: mediaUrl(rowMotion.url), posterUrl: mediaUrl(rowPoster.url) },
  pushup: { gifUrl: mediaUrl(pushupMotion.url), posterUrl: mediaUrl(pushupPoster.url) },
  landmine: { gifUrl: mediaUrl(landmineMotion.url), posterUrl: mediaUrl(landminePoster.url) },
};
export type Equipment = "barbell" | "dumbbell" | "landmine" | "bodyweight";
export type WorkoutPreference = "neutral" | "male" | "female";
export type WorkoutEnvironment = "home" | "gym" | "both";
export const workoutEnvironments = [
  { id: "home", label: "Home workout", detail: "No equipment needed" },
  { id: "gym", label: "Gym workout", detail: "Barbells, dumbbells & equipment" },
  { id: "both", label: "Both", detail: "Home & gym — all exercises" },
] as const;
export interface Exercise {
  id: string;
  name: string;
  audiences: ("male" | "female")[];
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
const definitions: Omit<Exercise, "posterUrl" | "gifUrl" | "fallbackImageUrl">[] = [
  {
    id: "press",
    audiences: ["male"],
    name: "Barbell Overhead Press",
    equipment: "barbell",
    weight: 30,
    reps: 12,
    met: 6,
    cue: "Press overhead, keeping your ribs down and core engaged.",
    tip: "Keep your wrists stacked above your elbows. Avoid arching your lower back.",
    image: mediaUrl(press.url),
  },
  {
    id: "incline",
    audiences: ["male"],
    name: "Incline Barbell Bench Press",
    equipment: "barbell",
    weight: 40,
    reps: 10,
    met: 6,
    cue: "Lower with control and press upward over your upper chest.",
    tip: "Keep your shoulder blades together and your feet planted on the floor.",
    image: mediaUrl(incline.url),
  },
  {
    id: "skull",
    audiences: ["male", "female"],
    name: "Barbell Skull Crushers",
    equipment: "barbell",
    weight: 20,
    reps: 12,
    met: 3.5,
    cue: "Bend at the elbows, then extend without moving your upper arms.",
    tip: "Keep your elbows pointing up. Use a controlled, comfortable range of motion.",
    image: mediaUrl(skull.url),
  },
  {
    id: "extension",
    audiences: ["male", "female"],
    name: "Seated Overhead Dumbbell Extension",
    equipment: "dumbbell",
    weight: 12,
    reps: 12,
    met: 3.5,
    cue: "Lower behind your head and extend your arms with control.",
    tip: "Keep your elbows close and your back supported.",
    image: mediaUrl(extension.url),
  },
  {
    id: "row",
    audiences: ["male", "female"],
    name: "Single-Arm Dumbbell Row",
    equipment: "dumbbell",
    weight: 16,
    reps: 12,
    met: 5,
    cue: "Pull toward your hip, keeping your back neutral.",
    tip: "Lead with your elbow and avoid twisting your torso. Train both sides evenly.",
    image: mediaUrl(row.url),
  },
  {
    id: "landmine",
    audiences: ["male"],
    name: "Landmine / T-Bar Row",
    equipment: "landmine",
    weight: 35,
    reps: 12,
    met: 6,
    cue: "Hinge at your hips and pull toward your lower chest.",
    tip: "Brace your core and keep your spine neutral through every rep.",
    image: mediaUrl(landmine.url),
  },
  {
    id: "pushup",
    audiences: ["male", "female"],
    name: "Push-Ups",
    equipment: "bodyweight",
    weight: 0,
    reps: 15,
    met: 3.8,
    cue: "Keep your back straight and lower until your chest nearly touches the floor.",
    tip: "Engage your core and avoid sagging. Keep your body in one straight line.",
    image: mediaUrl(pushup.url),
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
export const availableExercises = (environment: WorkoutEnvironment = "both", preference: WorkoutPreference = "neutral") =>
  exercises.filter((e) => (environment === "both" || (environment === "home" ? e.equipment === "bodyweight" : e.equipment !== "bodyweight")) && (preference === "neutral" || e.audiences.includes(preference)));
export const eligibleExerciseIds = (ids: string[], environment: WorkoutEnvironment = "both", preference: WorkoutPreference = "neutral") =>
  ids.filter((id) => availableExercises(environment, preference).some((e) => e.id === id));
