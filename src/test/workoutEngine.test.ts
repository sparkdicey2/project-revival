import { describe, it, expect } from "vitest";
import {
  generateWorkout,
  initialTarget,
  adaptiveReps,
  completeSet,
  calculateKcal,
  strengthPresets,
  hasStrongHistory,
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
  it("reduces all later same-exercise targets sequentially without increasing them", () => {
    const q = generateWorkout(["pushup", "press"], "Advanced", { pushup: { reps: 30, weight: 0 } }, () => 0,
      [{ queue: [1,2,3].map(n => ({ id: String(n), exerciseId: "pushup", setNumber: n, targetReps: 30, completedReps: 30, weight: 0, seconds: 0 })) }]);
    const next = completeSet(q, 0, 20, 20);
    expect(next.filter(s => s.exerciseId === "pushup").map(s => s.targetReps)).toEqual([30,25,20,15]);
    expect(next.filter(s => s.exerciseId === "press")).toEqual(q.filter(s => s.exerciseId === "press"));
  });
  it.each(["pushup", "press", "row"])("%s defaults to 30, 25, 20 without strong history", id => {
    expect(generateWorkout([id], "Intermediate", { [id]: { reps: 30, weight: 0 } }).map(s => s.targetReps)).toEqual([30,25,20]);
  });
  it("uses 30, 30, 25 for strong exercise-specific history", () => {
    const queue = generateWorkout(["pushup"], "Intermediate", { pushup: { reps: 30, weight: 0 } });
    const strong = [{ queue: queue.map(s => ({ ...s, completedReps: s.targetReps })) }];
    expect(hasStrongHistory("pushup", strong)).toBe(true);
    expect(hasStrongHistory("press", strong)).toBe(false);
    expect(generateWorkout(["pushup"], "Intermediate", { pushup: { reps: 30, weight: 0 } }, () => 0, strong).map(s => s.targetReps)).toEqual([30,30,25]);
    expect(generateWorkout(["pushup"], "Intermediate", { pushup: { reps: 30, weight: 0 } }, () => 0, [{queue: queue.map(s => ({ ...s, completedReps: 1 }))}]).map(s => s.targetReps)).toEqual([30,25,20]);
  });
  it("keeps later targets at a minimum of five", () => {
    expect(generateWorkout(["pushup"], "Advanced", {pushup: {reps: 10, weight: 0}}).map(s => s.targetReps)).toEqual([10,5,5,5]);
  });
  it.each([ ["Beginner",10,15], ["Intermediate",18,30], ["Advanced",28,45] ] as const)("%s has distinct rep and weight suggestions", (level,reps,weight) => {
    const presets = strengthPresets(level);
    expect(presets["pushup"]).toEqual({reps,weight:0});
    expect(presets["press"]?.weight).toBe(weight);
  });
  it("calculates duration-based MET calorie estimates", () => {
    expect(calculateKcal(60, 6, 70)).toBeCloseTo(7.35);
    expect(calculateKcal(0, 6)).toBe(0);
  });
});
