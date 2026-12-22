import { describe, it, expect } from "vitest";
import {
  generateWorkout,
  initialTarget,
  adaptiveReps,
  completeSet,
  calculateKcal,
} from "@/lib/workoutEngine";
describe("FitFlow workout rules", () => {
  it.each([
    ["Beginner", 2],
    ["Intermediate", 3],
    ["Advanced", 4],
  ] as const)("%s generates %i sets per exercise", (level, count) => {
    expect(generateWorkout(["pushup", "press"], level, {})).toHaveLength(count * 2);
  });
  it("initial reps snap down to five with a minimum of five", () => {
    expect(initialTarget(18)).toBe(15);
    expect(initialTarget(0)).toBe(5);
  });
  it("never chains distinct exercises across repeated shuffles", () => {
    for (let i = 0; i < 100; i++) {
      const q = generateWorkout(["pushup", "press", "row"], "Advanced", {});
      expect(q.every((s, j) => j === 0 || s.exerciseId !== q[j - 1]?.exerciseId)).toBe(true);
    }
  });
  it("single-exercise queues remain valid", () => {
    expect(generateWorkout(["pushup"], "Advanced", {})).toHaveLength(4);
  });
  it("adaptive reps use exact damped values, not multiples of five", () => {
    expect(adaptiveReps(20, 10)).toBe(16);
    expect(adaptiveReps(15, 10)).toBe(13);
    expect(adaptiveReps(20, 0)).toBe(0);
  });
  it("updates all remaining same-exercise sets only", () => {
    const q = generateWorkout(["pushup", "press"], "Advanced", {}, () => 0);
    const next = completeSet(q, 0, 10, 20);
    expect(next[0]?.completedReps).toBe(10);
    expect(
      next
        .filter((s) => s.exerciseId === "pushup" && s.completedReps === null)
        .every((s) => s.targetReps === 13),
    ).toBe(true);
    expect(next.filter((s) => s.exerciseId === "press").every((s) => s.targetReps === 10)).toBe(
      true,
    );
  });
  it("calculates duration-based MET calorie estimates", () => {
    expect(calculateKcal(60, 6, 70)).toBeCloseTo(7.35);
    expect(calculateKcal(0, 6)).toBe(0);
  });
});
