import { useEffect, useRef } from "react";

// Ejecuta callback al montar y luego cada intervalMs.
// Se pausa mientras la pestaña está oculta y se reanuda al volver.
export default function usePolling(callback, intervalMs, enabled = true) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return undefined;

    let timer = null;

    const run = () => savedCallback.current();

    const start = () => {
      if (timer) return;
      timer = setInterval(run, intervalMs);
    };

    const stop = () => {
      clearInterval(timer);
      timer = null;
    };

    const handleVisibility = () => {
      if (document.hidden) {
        stop();
      } else {
        run();
        start();
      }
    };

    run();
    start();
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [intervalMs, enabled]);
}
