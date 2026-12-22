import { useEffect, useState } from "react";
type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> };
type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element;
  webkitExitFullscreen?: () => Promise<void>;
};
export function useFullscreen() {
  const [isFullscreen, setFullscreen] = useState(false);
  useEffect(() => {
    const update = () =>
      setFullscreen(
        Boolean(
          document.fullscreenElement || (document as FullscreenDocument).webkitFullscreenElement,
        ),
      );
    document.addEventListener("fullscreenchange", update);
    document.addEventListener("webkitfullscreenchange", update);
    update();
    return () => {
      document.removeEventListener("fullscreenchange", update);
      document.removeEventListener("webkitfullscreenchange", update);
    };
  }, []);
  const enter = async () => {
    try {
      const el = document.documentElement as FullscreenElement;
      if (el.requestFullscreen) await el.requestFullscreen();
      else await el.webkitRequestFullscreen?.();
    } catch {
      /* Unsupported devices continue normally. */
    }
  };
  const toggle = async () => {
    try {
      if (isFullscreen) {
        if (document.exitFullscreen) await document.exitFullscreen();
        else await (document as FullscreenDocument).webkitExitFullscreen?.();
      } else await enter();
    } catch {
      /* Best effort. */
    }
  };
  return { isFullscreen, enter, toggle };
}
