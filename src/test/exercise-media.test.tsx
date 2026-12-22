import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ExerciseDemo, ExercisePoster } from "@/components/exercise-media";
import { getExercise } from "@/data/exercises";

afterEach(cleanup);
describe.each(["pushup", "landmine"])("%s media playback rules", (id) => {
  const exercise = getExercise(id);
  it("never mounts the GIF in selection previews", () => {
    const { container } = render(<ExercisePoster exercise={exercise} />);
    expect(screen.getByRole("img")).toHaveAttribute("src", exercise.posterUrl);
    expect(container.querySelector(`img[src="${exercise.gifUrl}"]`)).toBeNull();
  });
  it.each(["ready", "paused"] as const)("shows only a poster while %s", (mode) => {
    const { container } = render(<ExerciseDemo exercise={exercise} mode={mode} />);
    expect(container.querySelectorAll("img")).toHaveLength(1);
    expect(screen.getByRole("img")).toHaveAttribute("src", exercise.posterUrl);
  });
  it.each(["playing", "expanded"] as const)(
    "loads the GIF while %s with a poster until ready",
    (mode) => {
      const { container } = render(<ExerciseDemo exercise={exercise} mode={mode} />);
      const gif = container.querySelector(".exercise-animation")!;
      expect(gif).toHaveAttribute("src", exercise.gifUrl);
      expect(gif).not.toHaveClass("is-loaded");
      expect(screen.getByRole("img")).toHaveAttribute("src", exercise.posterUrl);
      fireEvent.load(gif);
      expect(gif).toHaveClass("is-loaded");
      expect(screen.getByRole("img")).toHaveAttribute("src", exercise.gifUrl);
    },
  );
  it("removes animation on pause and restores it on play", () => {
    const { container, rerender } = render(<ExerciseDemo exercise={exercise} mode="playing" />);
    fireEvent.load(container.querySelector(".exercise-animation")!);
    rerender(<ExerciseDemo exercise={exercise} mode="paused" />);
    expect(container.querySelector(".exercise-animation")).toBeNull();
    rerender(<ExerciseDemo exercise={exercise} mode="playing" />);
    expect(container.querySelector(".exercise-animation")).toHaveAttribute("src", exercise.gifUrl);
  });
  it("falls back to the static poster when a GIF request fails", () => {
    const { container } = render(<ExerciseDemo exercise={exercise} mode="playing" />);
    fireEvent.error(container.querySelector(".exercise-animation")!);
    expect(screen.getByRole("status")).toHaveTextContent("Animation unavailable");
    expect(screen.getByRole("img")).toHaveAttribute("src", exercise.posterUrl);
  });
  it("uses a clear static fallback when no matching GIF is configured", () => {
    render(<ExerciseDemo exercise={{ ...exercise, gifUrl: null }} mode="expanded" />);
    expect(screen.getByRole("status")).toHaveTextContent("Static demo");
    expect(screen.getByRole("img")).toHaveAttribute("src", exercise.posterUrl);
  });
  it("falls back to the illustration, then a message if both static files fail", () => {
    render(<ExercisePoster exercise={exercise} />);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByRole("img")).toHaveAttribute("src", exercise.fallbackImageUrl);
    fireEvent.error(screen.getByRole("img"));
    expect(screen.getByText("Preview unavailable")).toBeInTheDocument();
  });
});
