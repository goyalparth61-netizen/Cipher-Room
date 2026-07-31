import { useState, useEffect, useCallback, useRef } from "react";

export type GlitchVariant =
  | "rgb_split"
  | "horizontal_slice"
  | "character_corruption"
  | "scanline"
  | "power_surge";

export const REPLACEMENT_TEXTS = [
  "PROJECT ARES",
  "ACCESS LEVEL V",
  "MISSION READY",
  "SYSTEM BREACH",
];

interface GlitchState {
  active: boolean;
  variant: GlitchVariant;
  replacementText: string | null;
}

export function useHeroGlitch() {
  const [state, setState] = useState<GlitchState>({
    active: false,
    variant: "rgb_split",
    replacementText: null,
  });
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const scheduleNext = useCallback(() => {
    const delay = 15000 + Math.random() * 15000; // 15–30s

    timeoutRef.current = setTimeout(() => {
      const variants: GlitchVariant[] = [
        "rgb_split",
        "horizontal_slice",
        "character_corruption",
        "scanline",
        "power_surge",
      ];
      const variant = variants[Math.floor(Math.random() * variants.length)];
      const duration = 200 + Math.random() * 150; // 200–350ms

      // <10% chance of replacement text for 1-2 frames (~32-64ms)
      const shouldReplace = Math.random() < 0.1;
      const replacementText = shouldReplace
        ? REPLACEMENT_TEXTS[
            Math.floor(Math.random() * REPLACEMENT_TEXTS.length)
          ]
        : null;

      setState({ active: true, variant, replacementText });

      // If replacement text, briefly show it then continue the main glitch
      if (replacementText) {
        setTimeout(
          () => {
            setState((prev) => ({ ...prev, replacementText: null }));
          },
          40 + Math.random() * 40,
        );
      }

      // End the glitch
      setTimeout(() => {
        setState((prev) => ({ ...prev, active: false, replacementText: null }));
        scheduleNext();
      }, duration);
    }, delay);
  }, []);

  useEffect(() => {
    scheduleNext();
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [scheduleNext]);

  return state;
}
