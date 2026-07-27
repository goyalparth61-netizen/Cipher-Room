import { useEffect, useRef } from "react";
import { useRandomGlitch } from "@/hooks/useRandomGlitch";

export default function BackgroundEffects() {
  const isGlitching = useRandomGlitch(20000, 40000);
  const flickerRef = useRef<HTMLDivElement>(null);

  // Random screen flickers
  useEffect(() => {
    const flicker = () => {
      if (!flickerRef.current) return;
      const duration = 30 + Math.random() * 60;
      flickerRef.current.style.opacity = "0.015";
      setTimeout(() => {
        if (flickerRef.current) flickerRef.current.style.opacity = "0";
      }, duration);
    };

    const scheduleFlicker = () => {
      const delay = 5000 + Math.random() * 15000;
      setTimeout(() => {
        flicker();
        scheduleFlicker();
      }, delay);
    };

    scheduleFlicker();
  }, []);

  return (
    <>
      {/* Film grain overlay */}
      <div
        ref={flickerRef}
        className="fixed inset-0 z-[8] pointer-events-none bg-white transition-opacity duration-75"
        style={{ opacity: 0 }}
      />

      {/* Glitch effect (reduced opacity) */}
      {isGlitching && (
        <div
          className="fixed inset-0 z-[9] pointer-events-none"
          style={{
            background:
              "linear-gradient(180deg, transparent 0%, rgba(255,27,27,0.015) 50%, transparent 100%)",
            transform: "translateY(-2px)",
            animation: "glitch-slice 0.12s ease-in-out",
          }}
        />
      )}

      {/* Volumetric light rays (reduced opacity) */}
      <div
        className="fixed inset-0 z-[3] pointer-events-none opacity-[0.02]"
        style={{
          background: `
            repeating-linear-gradient(
              90deg,
              transparent,
              transparent 100px,
              rgba(255, 27, 27, 0.05) 100px,
              rgba(255, 27, 27, 0.05) 101px
            )
          `,
          maskImage:
            "linear-gradient(180deg, transparent 0%, black 30%, black 70%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(180deg, transparent 0%, black 30%, black 70%, transparent 100%)",
        }}
      />
    </>
  );
}
