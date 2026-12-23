import { act, renderHook, waitFor, cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { availableExercises, eligibleExerciseIds, exercises } from "@/data/exercises";
import { FitFlowProvider, useFitFlowStore } from "@/store/useFitFlowStore";

vi.mock("@/lib/guestStorage", () => ({
  loadGuest: async () => ({ prefs: null, history: [] }),
  saveGuestPreferences: vi.fn(), saveGuestHistory: vi.fn(), clearGuestCredential: vi.fn(), deleteGuestProgress: vi.fn(), transferGuestProgress: vi.fn(),
}));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: {
  onAuthStateChange: () => ({ data: { subscription: { unsubscribe: vi.fn() } } }),
  getUser: async () => ({ data: { user: null } }),
} } }));
afterEach(cleanup);

describe("Workout environment rules", () => {
  it("Home offers only no-equipment exercises, currently Push-Ups", () => {
    expect(availableExercises("home").map((e) => e.id)).toEqual(["pushup"]);
  });
  it("Gym offers every equipment exercise and excludes Push-Ups", () => {
    expect(availableExercises("gym").map((e) => e.id)).toEqual(["press", "incline", "skull", "extension", "row", "landmine"]);
  });
  it("Both offers the whole library, including for older saved preferences", () => {
    expect(availableExercises("both")).toEqual(exercises);
    expect(availableExercises()).toEqual(exercises);
  });
  it("removes incompatible selected exercises when changing environment", () => {
    expect(eligibleExerciseIds(["pushup", "press", "row"], "home")).toEqual(["pushup"]);
    expect(eligibleExerciseIds(["pushup", "press", "row"], "gym")).toEqual(["press", "row"]);
  });
  it("starts a fresh session from the updated compatible selection and resets playback", async () => {
    const { result } = renderHook(() => useFitFlowStore(), { wrapper: FitFlowProvider });
    await waitFor(() => expect(result.current.hydrated).toBe(true));
    act(() => result.current.update({ selected: ["pushup", "press"], level: "Beginner" }));
    act(() => result.current.begin());
    act(() => result.current.timer.play());
    expect(result.current.queue).toHaveLength(4);
    act(() => result.current.update({ environment: "home" }));
    expect(result.current.prefs.selected).toEqual(["pushup"]);
    act(() => result.current.begin());
    expect(result.current.queue).toHaveLength(2);
    expect(result.current.queue.every((s) => s.exerciseId === "pushup" && s.completedReps === null)).toBe(true);
    expect(result.current.timer.hasStarted).toBe(false);
    expect(result.current.index).toBe(0);
  });
});