import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import { useWorkoutTimer } from "@/hooks/useWorkoutTimer";
afterEach(() => vi.useRealTimers());
describe("FitFlow timestamp timers", () => {
  it("starts with five seconds of Get Ready then counts only active duration", () => {
    vi.useFakeTimers();
    const { result } = renderHook(useWorkoutTimer);
    act(() => result.current.play());
    expect(result.current.ready).toBe(5);
    act(() => vi.advanceTimersByTime(5000));
    expect(result.current.ready).toBe(null);
    expect(result.current.seconds).toBe(0);
    act(() => vi.advanceTimersByTime(2800));
    expect(result.current.seconds).toBeCloseTo(2.8);
  });
  it("excludes pause duration and retains elapsed time when resumed", () => {
    vi.useFakeTimers();
    const { result } = renderHook(useWorkoutTimer);
    act(() => result.current.play());
    act(() => vi.advanceTimersByTime(7000));
    act(() => result.current.pause());
    expect(result.current.seconds).toBe(2);
    act(() => vi.advanceTimersByTime(90000));
    expect(result.current.seconds).toBe(2);
    act(() => result.current.play());
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.seconds).toBe(5);
  });
  it("preserves countdown on pause and resets cleanly between sets", () => {
    vi.useFakeTimers();
    const { result } = renderHook(useWorkoutTimer);
    act(() => result.current.play());
    act(() => vi.advanceTimersByTime(2000));
    act(() => result.current.pause());
    expect(result.current.ready).toBe(3);
    act(() => vi.advanceTimersByTime(10000));
    act(() => result.current.play());
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.ready).toBe(null);
    expect(result.current.seconds).toBe(0);
    act(() => result.current.reset());
    expect(result.current.running).toBe(false);
    expect(result.current.ready).toBe(null);
    expect(result.current.seconds).toBe(0);
  });
  it("catches up by timestamp after a delayed browser tick", () => {
    vi.useFakeTimers();
    vi.setSystemTime(10000);
    const { result } = renderHook(useWorkoutTimer);
    act(() => result.current.play());
    act(() => vi.advanceTimersByTime(5000));
    vi.setSystemTime(45000);
    act(() => vi.advanceTimersByTime(100));
    expect(result.current.seconds).toBeCloseTo(30.1);
  });
});
