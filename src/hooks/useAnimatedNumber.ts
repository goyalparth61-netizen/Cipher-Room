import { useState, useEffect, useRef } from "react";

export function useAnimatedNumber(
  target: number,
  duration: number = 2000,
  delay: number = 0,
): number {
  const [current, setCurrent] = useState(0);
  const startTime = useRef<number | null>(null);
  const frameId = useRef<number>(0);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      startTime.current = null;

      const animate = (timestamp: number) => {
        if (!startTime.current) startTime.current = timestamp;
        const elapsed = timestamp - startTime.current;
        const progress = Math.min(elapsed / duration, 1);

        // Ease out cubic
        const eased = 1 - Math.pow(1 - progress, 3);
        setCurrent(Math.round(eased * target));

        if (progress < 1) {
          frameId.current = requestAnimationFrame(animate);
        }
      };

      frameId.current = requestAnimationFrame(animate);
    }, delay);

    return () => {
      clearTimeout(timeoutId);
      cancelAnimationFrame(frameId.current);
    };
  }, [target, duration, delay]);

  return current;
}
