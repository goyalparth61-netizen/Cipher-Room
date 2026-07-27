import { useRef } from "react";
import { motion } from "framer-motion";
import AnimatedButton from "./AnimatedButton";
import { useHeroGlitch } from "@/hooks/useHeroGlitch";

interface HeroProps {
  onEnterFacility?: () => void;
}

function glitchChar(c: string): string {
  if (c === " ") return " ";
  if (Math.random() < 0.5) {
    const chars = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    if (c === "I") return "1";
    if (c === "E") return "3";
    if (c === "O") return "0";
    return chars[Math.floor(Math.random() * chars.length)];
  }
  return c;
}

function corruptText(text: string): string {
  return text
    .split("")
    .map((c) => (c === " " ? " " : Math.random() < 0.4 ? glitchChar(c) : c))
    .join("");
}

export default function Hero({ onEnterFacility }: HeroProps) {
  const glitch = useHeroGlitch();
  const offsetsRef = useRef({
    red: "0",
    blue: "0",
    green: "0",
    clip1: "0%",
    clip2: "0%",
    clip3: "0%",
    clip4: "0%",
    clip5: "0%",
    clip6: "0%",
  });

  // Randomize offsets each render during glitch
  if (glitch.active) {
    offsetsRef.current = {
      red: `${(Math.random() - 0.5) * 6}px`,
      blue: `${(Math.random() - 0.5) * 6}px`,
      green: `${(Math.random() - 0.5) * 6}px`,
      clip1: `${Math.random() * 20}%`,
      clip2: `${Math.random() * 40}%`,
      clip3: `${Math.random() * 30}%`,
      clip4: `${Math.random() * 20}%`,
      clip5: `${Math.random() * 40}%`,
      clip6: `${Math.random() * 30}%`,
    };
  }

  const fullText =
    glitch.replacementText ||
    (glitch.active && glitch.variant === "character_corruption"
      ? corruptText("CIPHER ROOM")
      : "CIPHER ROOM");

  const parts = fullText.split(" ");
  const firstWord = parts[0] || fullText;
  const secondWord = parts.slice(1).join(" ") || "";

  const o = offsetsRef.current;

  return (
    <div className="relative z-20 flex flex-col items-center justify-center min-h-screen px-6">
      {/* Top label */}
      <motion.div
        className="mb-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
      >
        <span className="text-[10px] tracking-[0.3em] text-red-500/70 font-orbitron">
          PROJECT ARES
        </span>
      </motion.div>

      {/* Main title with glitch */}
      <motion.h1
        className="text-6xl md:text-8xl lg:text-9xl font-orbitron font-bold tracking-[0.15em] text-[#eeeeee] text-center leading-none mb-6 relative select-none"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
      >
        {/* RGB split layers */}
        {glitch.active && glitch.variant === "rgb_split" && (
          <>
            <span
              className="absolute inset-0 pointer-events-none"
              style={{
                color: "rgba(255,0,0,0.6)",
                transform: `translate(${o.red}, 0)`,
                clipPath: `inset(${o.clip1} 0 ${o.clip2} 0)`,
                mixBlendMode: "screen",
              }}
              aria-hidden="true"
            >
              {fullText}
            </span>
            <span
              className="absolute inset-0 pointer-events-none"
              style={{
                color: "rgba(0,100,255,0.6)",
                transform: `translate(${o.blue}, 0)`,
                clipPath: `inset(${o.clip3} 0 ${o.clip4} 0)`,
                mixBlendMode: "screen",
              }}
              aria-hidden="true"
            >
              {fullText}
            </span>
            <span
              className="absolute inset-0 pointer-events-none"
              style={{
                color: "rgba(0,255,100,0.4)",
                transform: `translate(${o.green}, 0)`,
                clipPath: `inset(${o.clip5} 0 ${o.clip6} 0)`,
                mixBlendMode: "screen",
              }}
              aria-hidden="true"
            >
              {fullText}
            </span>
          </>
        )}
        {/* Power surge bloom */}
        {glitch.active && glitch.variant === "power_surge" && (
          <span
            className="absolute inset-0 pointer-events-none"
            style={{
              color: "#ffffff",
              textShadow:
                "0 0 20px rgba(255,255,255,0.8), 0 0 40px rgba(255,255,255,0.4), 0 0 80px rgba(255,255,255,0.2)",
              opacity: 0.9,
            }}
            aria-hidden="true"
          >
            {fullText}
          </span>
        )}
        {/* Scanline */}
        {glitch.active && glitch.variant === "scanline" && (
          <span
            className="absolute inset-0 pointer-events-none overflow-hidden"
            aria-hidden="true"
          >
            <span
              className="absolute left-0 w-full"
              style={{
                height: "3px",
                top: `${10 + Math.random() * 80}%`,
                background:
                  "repeating-linear-gradient(0deg, rgba(255,255,255,0.15) 0px, rgba(255,255,255,0.15) 1px, transparent 1px, transparent 4px)",
                boxShadow: "0 0 10px rgba(255,255,255,0.3)",
              }}
            />
          </span>
        )}
        {/* Horizontal slicing */}
        {glitch.active && glitch.variant === "horizontal_slice" && (
          <span
            className="absolute inset-0 pointer-events-none overflow-hidden"
            aria-hidden="true"
          >
            <span
              className="absolute left-0 w-full bg-red-500/10"
              style={{
                height: `${2 + Math.random() * 6}px`,
                top: `${Math.random() * 60 + 10}%`,
                transform: `translateX(${(Math.random() - 0.5) * 20}px)`,
              }}
            />
            <span
              className="absolute left-0 w-full bg-blue-500/8"
              style={{
                height: `${2 + Math.random() * 4}px`,
                top: `${Math.random() * 60 + 10}%`,
                transform: `translateX(${(Math.random() - 0.5) * 15}px)`,
              }}
            />
          </span>
        )}
        {/* Main visible text */}
        <span className="inline-block relative z-[1]">{firstWord}</span>{" "}
        <span className="inline-block text-red-500/90 relative z-[1]">
          {secondWord || "ROOM"}
        </span>
      </motion.h1>

      {/* Subtitle */}
      <motion.p
        className="text-sm md:text-base text-[#8d8d8d] tracking-[0.15em] text-center max-w-md mb-10 font-light"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 0.8 }}
      >
        "A unique AI-generated cyber escape experience."
      </motion.p>

      {/* Buttons */}
      <motion.div
        className="flex flex-col sm:flex-row items-center gap-4"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 1.1 }}
      >
        <AnimatedButton variant="primary" onClick={onEnterFacility}>
          ENTER FACILITY
        </AnimatedButton>
        <AnimatedButton variant="secondary">VIEW DOSSIER</AnimatedButton>
      </motion.div>

      {/* Decorative line */}
      <motion.div
        className="mt-12 w-16 h-[1px] bg-gradient-to-r from-transparent via-red-500/30 to-transparent"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1, delay: 1.5 }}
      />
    </div>
  );
}
