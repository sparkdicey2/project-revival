import { useEffect, useState } from "react";
import type { Exercise } from "@/data/exercises";

// Mount with exercise.id as key so a different exercise starts with fresh load state.
export function ExercisePoster({ exercise }: { exercise: Exercise }) {
  const [failed, setFailed] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  if (unavailable) return <span className="media-unavailable">Preview unavailable</span>;
  return (
    <img
      src={failed ? exercise.fallbackImageUrl : exercise.posterUrl}
      width={210}
      height={154}
      alt={exercise.name}
      loading="lazy"
      onError={() => (failed ? setUnavailable(true) : setFailed(true))}
    />
  );
}

export function ExerciseDemo({
  exercise,
  mode,
}: {
  exercise: Exercise;
  mode: "ready" | "paused" | "playing" | "expanded";
}) {
  const [loaded, setLoaded] = useState(false);
  const [gifFailed, setGifFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const animate = mode === "playing" || mode === "expanded";
  useEffect(() => {
    if (!animate) setLoaded(false);
  }, [animate]);
  const showGif = animate && !!exercise.gifUrl && !gifFailed;
  return (
    <div className="exercise-demo" data-testid="exercise-demo" data-mode={mode}>
      {!unavailable ? (
        <img
          className="exercise-poster"
          src={posterFailed ? exercise.fallbackImageUrl : exercise.posterUrl}
          alt={showGif && loaded ? "" : exercise.name}
          width={400}
          height={400}
          fetchPriority="high"
          onError={() => (posterFailed ? setUnavailable(true) : setPosterFailed(true))}
        />
      ) : (
        <span className="media-unavailable">
          Exercise preview unavailable. Follow the form cues above.
        </span>
      )}
      {showGif && (
        <img
          className={`exercise-animation ${loaded ? "is-loaded" : ""}`}
          src={exercise.gifUrl ?? ""}
          alt={loaded ? exercise.name : ""}
          width={400}
          height={400}
          fetchPriority="high"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setGifFailed(true);
            setLoaded(false);
          }}
        />
      )}
      {(!exercise.gifUrl || gifFailed) && (
        <span className="media-status" role="status">
          Animation unavailable · Static demo
        </span>
      )}
      {showGif && !loaded && (
        <span className="media-status" role="status">
          Loading animation…
        </span>
      )}
    </div>
  );
}
