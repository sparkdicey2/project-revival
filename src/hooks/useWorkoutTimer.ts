import { useEffect, useRef, useState } from "react";
export function useWorkoutTimer() {
  const [running, setRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [ready, setReady] = useState<number | null>(null);
  const phase = useRef<"idle" | "ready" | "active">("idle");
  const start = useRef(0);
  const saved = useRef(0);
  const readyRemaining = useRef(5000);
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const now = Date.now();
      if (phase.current === "ready") {
        const left = readyRemaining.current - (now - start.current);
        if (left <= 0) {
          phase.current = "active";
          start.current = now + left;
          setReady(null);
        } else setReady(Math.ceil(left / 1000));
      }
      if (phase.current === "active") setSeconds((saved.current + now - start.current) / 1000);
    };
    tick();
    const interval = window.setInterval(tick, 100);
    return () => clearInterval(interval);
  }, [running]);
  const pause = () => {
    if (!running) return;
    if (phase.current === "active") {
      saved.current += Date.now() - start.current;
      setSeconds(saved.current / 1000);
    } else if (phase.current === "ready")
      readyRemaining.current = Math.max(0, readyRemaining.current - (Date.now() - start.current));
    setRunning(false);
  };
  const play = () => {
    if (running) return;
    setHasStarted(true);
    if (phase.current === "idle") {
      phase.current = "ready";
      readyRemaining.current = 5000;
      setReady(5);
    }
    start.current = Date.now();
    setRunning(true);
  };
  const reset = () => {
    setHasStarted(false);
    phase.current = "idle";
    saved.current = 0;
    readyRemaining.current = 5000;
    setSeconds(0);
    setReady(null);
    setRunning(false);
  };
  return { running, seconds, ready, hasStarted, pause, play, reset };
}
