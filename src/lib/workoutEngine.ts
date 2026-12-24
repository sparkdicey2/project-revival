import { getExercise, exercises } from "@/data/exercises";
export type Strength = "Beginner" | "Intermediate" | "Advanced";
export interface Baseline {
  reps: number;
  weight: number;
}
export interface WorkoutSet {
  id: string;
  exerciseId: string;
  setNumber: number;
  targetReps: number;
  weight: number;
  completedReps: number | null;
  seconds: number;
}
export const setsPerLevel: Record<Strength, number> = { Beginner: 2, Intermediate: 3, Advanced: 4 };
export const initialTarget = (baseline: number) =>
  Math.max(5, Math.floor(Math.max(0, baseline) / 5) * 5);
export function strengthPresets(level: Strength): Record<string, Baseline> {
  const factor = level === "Beginner" ? 0.5 : level === "Advanced" ? 1.5 : 1;
  return Object.fromEntries(exercises.map((exercise) => [exercise.id, {
    reps: exercise.equipment === "bodyweight"
      ? ({ Beginner: 10, Intermediate: 18, Advanced: 28 })[level]
      : ({ Beginner: 10, Intermediate: 12, Advanced: 15 })[level],
    weight: exercise.equipment === "bodyweight" ? 0 : Math.round(exercise.weight * factor * 2) / 2,
  }]));
}
export function hasStrongHistory(id: string, history: { queue: WorkoutSet[] }[]): boolean {
  const sets: WorkoutSet[] = [];
  let sessions = 0;
  for (const session of history) {
    const matching = session.queue.filter((set) => set.exerciseId === id);
    if (!matching.length) continue;
    sets.push(...matching);
    if (++sessions === 3) break;
  }
  return sets.length >= 3 && sets.filter((set) => set.completedReps !== null && set.completedReps >= set.targetReps).length / sets.length >= 0.8;
}
export function generateWorkout(
  ids: string[],
  level: Strength,
  baselines: Record<string, Baseline>,
  random: () => number = Math.random,
  history: { queue: WorkoutSet[] }[] = [],
): WorkoutSet[] {
  const unique = [...new Set(ids)];
  const buckets = unique.map((id) => {
    const strong = hasStrongHistory(id, history);
    return Array.from({ length: setsPerLevel[level] }, (_, i) => ({
      id: `${id}-${i + 1}`,
      exerciseId: id,
      setNumber: i + 1,
      targetReps: Math.max(5, initialTarget(baselines[id]?.reps ?? getExercise(id).reps) - 5 * (strong ? Math.floor(i / 2) : i)),
      weight: baselines[id]?.weight ?? getExercise(id).weight,
      completedReps: null,
      seconds: 0,
    }));
  });
  const queue: WorkoutSet[] = [];
  let last = "";
  // Largest remaining bucket first guarantees feasibility for equal-sized exercise buckets.
  while (buckets.some((b) => b.length)) {
    const candidates = buckets.filter(
      (b) => b.length && (unique.length === 1 || b[0]?.exerciseId !== last),
    );
    if (!candidates.length) throw new Error("Unable to interleave workout");
    const max = Math.max(...candidates.map((b) => b.length));
    const ties = candidates.filter((b) => b.length === max);
    const chosen = ties[Math.min(ties.length - 1, Math.floor(random() * ties.length))];
    const next = chosen?.shift();
    if (next) {
      queue.push(next);
      last = next.exerciseId;
    }
  }
  return queue;
}
export function adaptiveReps(target: number, actual: number): number {
  return actual === 0 ? 0 : Math.max(1, Math.round(target * 0.6 + actual * 0.4));
}
export function completeSet(
  queue: WorkoutSet[],
  index: number,
  actual: number,
  seconds: number,
): WorkoutSet[] {
  const current = queue[index];
  if (!current) return queue;
  let remaining = 0;
  return queue.map((set, i) =>
    i === index
      ? { ...set, completedReps: actual, seconds }
      : i > index &&
          set.exerciseId === current.exerciseId &&
          set.completedReps === null &&
          actual < current.targetReps
        ? { ...set, targetReps: Math.min(set.targetReps, Math.max(5, current.targetReps - 5 * ++remaining)) }
        : set,
  );
}
// MET × 3.5 × body mass / 200 yields kcal/min. Volume is tracked separately, not double-counted.
export const calculateKcal = (seconds: number, met: number, bodyMassKg = 70) =>
  (Math.max(0, seconds) * met * 3.5 * bodyMassKg) / 12000;
export const workoutVolume = (queue: WorkoutSet[]) =>
  queue.reduce((sum, s) => sum + (s.completedReps ?? 0) * s.weight, 0);
export const formatTime = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
