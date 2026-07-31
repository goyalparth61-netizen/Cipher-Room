import { useEffect, useState, useCallback } from "react";

interface ParallaxOffset {
  x: number;
  y: number;
}

const MAX_OFFSET = 8;

export function useMouseParallax(): ParallaxOffset {
  const [offset, setOffset] = useState<ParallaxOffset>({ x: 0, y: 0 });

  const handleMouseMove = useCallback((e: MouseEvent) => {
    const xPercent = (e.clientX / window.innerWidth - 0.5) * 2;
    const yPercent = (e.clientY / window.innerHeight - 0.5) * 2;
    setOffset({
      x: xPercent * MAX_OFFSET,
      y: yPercent * MAX_OFFSET,
    });
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [handleMouseMove]);

  return offset;
}
