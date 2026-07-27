import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Typewriter from "./Typewriter";

interface EntrySequenceProps {
  onComplete: () => void;
}

/* ── SCENE TIMING (seconds) ───────────────────────────────────── */
const T = {
  AUTHORIZATION: 1.8,
  VERIFICATION: 2.0,
  FACILITY_ACCESS: 2.5,
  WELCOME: 1.8,
};

type Scene = "authorization" | "verification" | "facility" | "welcome" | "done";

/* ── SCENE 1: Authorization ───────────────────────────────────── */
function SceneAuthorization({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState<"idle" | "pulse" | "glitch" | "fade">(
    "idle",
  );

  useEffect(() => {
    const t = setTimeout(() => setPhase("pulse"), 200);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (phase !== "pulse") return;
    const t = setTimeout(() => setPhase("glitch"), 500);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "glitch") return;
    const t = setTimeout(() => setPhase("fade"), 300);
    return () => clearTimeout(t);
  }, [phase]);

  useEffect(() => {
    if (phase !== "fade") return;
    const t = setTimeout(onDone, 800);
    return () => clearTimeout(t);
  }, [phase, onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] bg-black"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Red pulse */}
      {phase === "pulse" && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.35, 0] }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(255,0,0,0.3) 0%, rgba(255,0,0,0.08) 50%, transparent 70%)",
          }}
        />
      )}

      {/* Glitch — short, subtle */}
      {phase === "glitch" && (
        <motion.div
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: [0, 0.15, 0] }}
          transition={{ duration: 0.3, ease: "easeInOut" }}
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)'/%3E%3C/svg%3E\")",
              backgroundSize: "256px 256px",
            }}
          />
          <div className="absolute top-[30%] left-0 right-0 h-[2px] bg-red-600/50" />
          <div className="absolute top-[55%] left-0 right-0 h-[2px] bg-red-600/50" />
        </motion.div>
      )}

      {/* Fade to black */}
      {phase === "fade" && (
        <motion.div
          className="absolute inset-0 bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, ease: "easeInOut" }}
        />
      )}
    </motion.div>
  );
}

/* ── SCENE 2: Verification ────────────────────────────────────── */
const VERIFY_LINES = [
  { text: "INITIALIZING SYSTEM...", delay: 150 },
  { text: "Loading Neural Network...", delay: 350 },
  { text: "Connecting To ARES...", delay: 350 },
  { text: "ACCESS GRANTED", delay: 300 },
];

function SceneVerification({ onDone }: { onDone: () => void }) {
  const [typingComplete, setTypingComplete] = useState(false);
  const [canExit, setCanExit] = useState(false);

  useEffect(() => {
    if (!typingComplete) return;
    // Let ACCESS GRANTED breathe for a moment
    const t = setTimeout(() => setCanExit(true), 500);
    return () => clearTimeout(t);
  }, [typingComplete]);

  useEffect(() => {
    if (!canExit) return;
    const t = setTimeout(onDone, 600);
    return () => clearTimeout(t);
  }, [canExit, onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="max-w-md w-full px-6">
        <div className="border border-red-900/30 bg-[#0a0a0a]/95 p-5 rounded-sm">
          {/* Header */}
          <div className="flex items-center gap-2 mb-3 pb-3 border-b border-red-900/20">
            <div className="w-2 h-2 rounded-full bg-red-600" />
            <span className="text-[10px] text-red-400/60 tracking-widest uppercase font-orbitron">
              ARES Terminal
            </span>
          </div>

          <Typewriter
            lines={VERIFY_LINES}
            onComplete={() => setTypingComplete(true)}
            className="min-h-[140px]"
          />

          {/* Status indicator — appears after typing done */}
          {typingComplete && (
            <motion.div
              className="mt-3 pt-3 border-t border-red-900/20"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: "easeInOut" }}
            >
              <div className="flex items-center gap-2 text-[11px] text-green-500/70">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                Connection established — Handshake complete
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ── SCENE 3: Facility Access (emotional high point) ──────────── */
function SceneFacility({ onDone }: { onDone: () => void }) {
  const [doorOpen, setDoorOpen] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    // Door starts opening after a brief pause
    const t1 = setTimeout(() => setDoorOpen(true), 400);
    // Begin fade out after door is fully open + breathing room
    const t2 = setTimeout(() => setFadeOut(true), 2000);
    // Call onDone after fade completes
    const t3 = setTimeout(onDone, 2500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
    >
      {/* Scene background — dark atmospheric gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-[#0a0a0a] to-[#050505]" />

      {/* Light spill from behind door — grows as door opens */}
      <motion.div
        className="absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: doorOpen ? 0.2 : 0 }}
        transition={{ duration: 1.2, ease: "easeInOut" }}
        style={{
          background:
            "radial-gradient(ellipse at 50% 60%, rgba(255,180,100,0.12) 0%, rgba(255,27,27,0.04) 40%, transparent 65%)",
        }}
      />

      {/* Door frame */}
      <div className="relative w-56 h-80 z-10">
        {/* Door frame border */}
        <div className="absolute inset-0 border-2 border-red-900/40" />

        {/* Left door */}
        <motion.div
          className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-[#1a1a1a] to-[#0d0d0d] border-r border-red-900/30 flex items-center justify-center overflow-hidden"
          animate={doorOpen ? { x: "-105%" } : { x: 0 }}
          transition={{ duration: 1.0, ease: [0.4, 0, 0.2, 1] }}
        >
          <span className="text-[8px] tracking-[0.3em] text-red-500/30 font-orbitron rotate-90 select-none">
            SECURITY
          </span>
        </motion.div>

        {/* Right door */}
        <motion.div
          className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#1a1a1a] to-[#0d0d0d] border-l border-red-900/30 flex items-center justify-center overflow-hidden"
          animate={doorOpen ? { x: "105%" } : { x: 0 }}
          transition={{ duration: 1.0, ease: [0.4, 0, 0.2, 1] }}
        >
          <span className="text-[8px] tracking-[0.3em] text-red-500/30 font-orbitron -rotate-90 select-none">
            DOOR
          </span>
        </motion.div>

        {/* Center lock — fades and shrinks */}
        <motion.div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20"
          animate={
            doorOpen
              ? { scale: 0, opacity: 0, rotate: 120 }
              : { scale: 1, opacity: 1, rotate: 0 }
          }
          transition={{ duration: 0.5, ease: "easeInOut" }}
        >
          <div className="w-10 h-10 border-2 border-red-500/50 rounded-full flex items-center justify-center bg-black/50">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="rgba(255,27,27,0.7)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0110 0v4" />
            </svg>
          </div>
        </motion.div>

        {/* Gap light — light spilling through the opening */}
        <motion.div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-full z-10"
          animate={doorOpen ? { width: "40%" } : { width: "0%" }}
          transition={{ duration: 1.0, ease: "easeInOut" }}
          style={{
            background:
              "linear-gradient(90deg, rgba(255,180,100,0.08) 0%, rgba(255,200,150,0.12) 50%, rgba(255,180,100,0.08) 100%)",
          }}
        />

        {/* Smoke particles — subtle rising effect */}
        {doorOpen && (
          <div className="absolute inset-0 z-0 pointer-events-none">
            {Array.from({ length: 6 }).map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-8 h-8 rounded-full"
                style={{
                  background:
                    "radial-gradient(ellipse, rgba(200,200,200,0.03) 0%, transparent 70%)",
                  left: `${30 + i * 10}%`,
                  bottom: "10%",
                }}
                initial={{ opacity: 0, y: 0, scale: 0.5 }}
                animate={{
                  opacity: [0, 0.15, 0],
                  y: [-40, -120],
                  x: [0, (i % 2 === 0 ? 1 : -1) * 15],
                  scale: [0.5, 1.8, 2.5],
                }}
                transition={{
                  duration: 2.5 + i * 0.3,
                  ease: "easeInOut",
                  repeat: Infinity,
                  delay: i * 0.4,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Status text below door */}
      <motion.div
        className="absolute bottom-24 left-1/2 -translate-x-1/2 z-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.5 }}
      >
        <motion.p
          className="text-[10px] tracking-[0.2em] font-orbitron"
          animate={
            doorOpen
              ? { color: "rgba(0, 255, 100, 0.7)" }
              : { color: "rgba(255, 27, 27, 0.6)" }
          }
          transition={{ duration: 0.8, ease: "easeInOut" }}
        >
          {doorOpen ? "DOOR UNLOCKED" : "UNLOCKING..."}
        </motion.p>
      </motion.div>

      {/* Camera push — slow zoom effect */}
      <motion.div
        className="absolute inset-0 z-0"
        initial={{ scale: 1 }}
        animate={doorOpen ? { scale: 1.08 } : { scale: 1 }}
        transition={{ duration: 2.0, ease: "easeInOut" }}
        style={{
          background:
            "radial-gradient(ellipse at 50% 55%, transparent 40%, rgba(5,5,5,0.4) 100%)",
        }}
      />

      {/* Vignette intensifies during push */}
      <motion.div
        className="absolute inset-0 z-0 pointer-events-none"
        initial={{ opacity: 0.2 }}
        animate={doorOpen ? { opacity: 0.5 } : { opacity: 0.2 }}
        transition={{ duration: 1.8, ease: "easeInOut" }}
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 40%, rgba(5,5,5,0.7) 100%)",
        }}
      />

      {/* Fade out transition */}
      {fadeOut && (
        <motion.div
          className="absolute inset-0 z-30 bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        />
      )}
    </motion.div>
  );
}

/* ── SCENE 4: Welcome ─────────────────────────────────────────── */
function SceneWelcome({ onDone }: { onDone: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setFadeOut(true), 1200);
    const t2 = setTimeout(onDone, 1800);
    return () => {
      clearTimeout(t);
      clearTimeout(t2);
    };
  }, [onDone]);

  // ARES hologram — pulsing wireframe circle
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let frame: number;
    let time = 0;

    const draw = () => {
      time += 0.015;
      ctx.clearRect(0, 0, 80, 80);

      const cx = 40,
        cy = 40,
        r = 28;

      // Outer ring — pulsing
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 27, 27, ${0.25 + Math.sin(time) * 0.1})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Inner ring — counter-rotating
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.65, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 27, 27, ${0.15 + Math.sin(time * 1.3) * 0.06})`;
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // Crosshairs
      ctx.beginPath();
      ctx.moveTo(cx - r - 4, cy);
      ctx.lineTo(cx + r + 4, cy);
      ctx.moveTo(cx, cy - r - 4);
      ctx.lineTo(cx, cy + r + 4);
      ctx.strokeStyle = `rgba(255, 27, 27, 0.08)`;
      ctx.lineWidth = 0.4;
      ctx.stroke();

      // Center dot
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 27, 27, ${0.35 + Math.sin(time * 0.8) * 0.1})`;
      ctx.fill();

      frame = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7, ease: "easeInOut" }}
    >
      {/* Background gradient */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-[#0a0a0a] to-[#050505]" />

      {/* ARES hologram */}
      <motion.div
        className="relative z-10"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
      >
        <div className="text-center">
          {/* Hologram canvas */}
          <div className="w-20 h-20 mx-auto mb-5 relative">
            <canvas
              ref={canvasRef}
              width={80}
              height={80}
              className="w-full h-full"
            />

            {/* Holographic glow */}
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(ellipse at center, rgba(255,27,27,0.06) 0%, transparent 60%)",
              }}
            />
          </div>

          {/* Welcome text */}
          <motion.p
            className="text-[12px] tracking-[0.25em] text-red-400/70 font-orbitron mb-2"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6, ease: "easeInOut" }}
          >
            WELCOME, OPERATOR
          </motion.p>

          <motion.p
            className="text-[14px] tracking-[0.15em] text-[#eeeeee]/80"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6, ease: "easeInOut" }}
          >
            Facility access granted.
          </motion.p>

          {/* Decorative line */}
          <motion.div
            className="mx-auto mt-5 w-12 h-[1px] bg-gradient-to-r from-transparent via-red-500/40 to-transparent"
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ delay: 0.8, duration: 0.5, ease: "easeInOut" }}
          />
        </div>
      </motion.div>

      {/* Fade to black for transition to /home */}
      {fadeOut && (
        <motion.div
          className="absolute inset-0 z-20 bg-black"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeInOut" }}
        />
      )}
    </motion.div>
  );
}

/* ── MASTER CONTROLLER ─────────────────────────────────────────── */
export default function EntrySequence({ onComplete }: EntrySequenceProps) {
  const [scene, setScene] = useState<Scene>("authorization");

  const advance = useCallback(() => {
    setScene((prev) => {
      switch (prev) {
        case "authorization":
          return "verification";
        case "verification":
          return "facility";
        case "facility":
          return "welcome";
        case "welcome":
          return "done";
        default:
          return "done";
      }
    });
  }, []);

  useEffect(() => {
    if (scene !== "done") return;
    const t = setTimeout(onComplete, 300);
    return () => clearTimeout(t);
  }, [scene, onComplete]);

  return (
    <AnimatePresence mode="wait">
      {scene === "authorization" && (
        <SceneAuthorization key="authz" onDone={advance} />
      )}
      {scene === "verification" && (
        <SceneVerification key="verify" onDone={advance} />
      )}
      {scene === "facility" && (
        <SceneFacility key="facility" onDone={advance} />
      )}
      {scene === "welcome" && <SceneWelcome key="welcome" onDone={advance} />}
    </AnimatePresence>
  );
}
