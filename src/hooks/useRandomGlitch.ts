import { useState, useEffect, useCallback } from "react";

export function useRandomGlitch(minInterval = 20000, maxInterval = 40000) {
  const [isGlitching, setIsGlitching] = useState(false);

  const triggerGlitch = useCallback(() => {
    setIsGlitching(true);
    setTimeout(() => setIsGlitching(false), 150 + Math.random() * 200);

    const nextDelay = minInterval + Math.random() * (maxInterval - minInterval);
    setTimeout(triggerGlitch, nextDelay);
  }, [minInterval, maxInterval]);

  useEffect(() => {
    const initialDelay =
      minInterval + Math.random() * (maxInterval - minInterval);
    const timeoutId = setTimeout(triggerGlitch, initialDelay);
    return () => clearTimeout(timeoutId);
  }, [triggerGlitch, minInterval, maxInterval]);

  return isGlitching;
}
