import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRandomGlitch } from "@/hooks/useRandomGlitch";

export default function GlitchTitle() {
  const isGlitching = useRandomGlitch(20000, 45000);
  const [visible, setVisible] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    if (isGlitching) {
      setVisible(true);
      const duration = 300 + Math.random() * 200; // 300–500ms
      timeoutRef.current = setTimeout(() => setVisible(false), duration);
    }
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [isGlitching]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed z-50 pointer-events-none select-none"
          style={{
            left: "5%",
            bottom: "6%",
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.08 }}
        >
          <div className="relative">
            {/* RGB Split text layers */}
            <div
              className="relative"
              style={{
                fontFamily: "'Orbitron', sans-serif",
                fontWeight: 800,
              }}
            >
              {/* Red channel */}
              <span
                className="absolute top-0 left-0 text-white"
                style={{
                  clipPath: "inset(0 0 0 0)",
                  textShadow:
                    "2px 0 rgba(255,0,0,0.8), -1px 0 rgba(0,100,255,0.6)",
                  transform: `translate(${Math.random() > 0.5 ? "2px" : "-2px"}, 0)`,
                  opacity: 0.9,
                  fontSize: "clamp(1.2rem, 2.5vw, 2rem)",
                  letterSpacing: "0.05em",
                  lineHeight: 1.1,
                  color: "#ffffff",
                }}
              >
                CIPHER ROOM
              </span>

              {/* Blue channel */}
              <span
                className="absolute top-0 left-0 text-white"
                style={{
                  clipPath: "inset(20% 0 40% 0)",
                  textShadow:
                    "-2px 0 rgba(0,100,255,0.8), 1px 0 rgba(255,0,0,0.6)",
                  transform: `translate(${Math.random() > 0.5 ? "2.5px" : "-2.5px"}, 0)`,
                  opacity: 0.85,
                  fontSize: "clamp(1.2rem, 2.5vw, 2rem)",
                  letterSpacing: "0.05em",
                  lineHeight: 1.1,
                  color: "#ffffff",
                }}
              >
                CIPHER ROOM
              </span>

              {/* Green/main channel */}
              <span
                className="relative inline-block text-white"
                style={{
                  fontSize: "clamp(1.2rem, 2.5vw, 2rem)",
                  letterSpacing: "0.05em",
                  lineHeight: 1.1,
                  fontWeight: 800,
                  fontFamily: "'Orbitron', sans-serif",
                  color: "#ffffff",
                  textShadow:
                    "0 0 8px rgba(255,27,27,0.4), 0 0 20px rgba(255,27,27,0.15)",
                }}
              >
                CIPHER ROOM
              </span>

              {/* Digital tearing overlay */}
              <div
                className="absolute top-0 left-0 w-full h-full pointer-events-none"
                style={{
                  background: `linear-gradient(
                    to bottom,
                    transparent 0%,
                    rgba(255,255,255,0.03) ${20 + Math.random() * 10}%,
                    transparent ${30 + Math.random() * 10}%,
                    rgba(255,255,255,0.02) ${60 + Math.random() * 10}%,
                    transparent 100%
                  )`,
                  mixBlendMode: "screen",
                }}
              />
            </div>

            {/* Subtitle */}
            <div
              className="mt-1 overflow-hidden"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
              }}
            >
              <motion.span
                className="inline-block text-[10px] tracking-[0.25em] text-red-400/60"
                animate={{
                  opacity: [0.6, 0.3, 0.7, 0.4, 0.6],
                  x: [0, -1, 2, -1, 0],
                }}
                transition={{ duration: 0.3, repeat: 1 }}
              >
                ARES // FACILITY NETWORK // CLASSIFIED
              </motion.span>
            </div>

            {/* Scanline distortion overlay */}
            <div
              className="absolute inset-0 pointer-events-none overflow-hidden"
              style={{ opacity: 0.3 }}
            >
              <div
                className="w-full"
                style={{
                  height: "2px",
                  background: "rgba(255,255,255,0.15)",
                  position: "absolute",
                  top: `${20 + Math.random() * 60}%`,
                  left: 0,
                  boxShadow: "0 0 6px rgba(255,255,255,0.2)",
                }}
              />
            </div>

            {/* Chromatic aberration edge glow */}
            <div
              className="absolute -inset-2 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse at 50% 50%, transparent 60%, rgba(255,0,0,0.04) 70%, rgba(0,100,255,0.04) 80%, transparent 90%)",
                mixBlendMode: "screen",
              }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
