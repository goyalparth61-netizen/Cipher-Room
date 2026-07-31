import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Typewriter from "./Typewriter";

interface EntrySequenceProps {
  onComplete: () => void;
}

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
    const t1 = setTimeout(() => setDoorOpen(true), 400);
    const t2 = setTimeout(() => setFadeOut(true), 2000);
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
      <div className="absolute inset-0 bg-gradient-to-b from-[#050505] via-[#0a0a0a] to-[#050505]" />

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

      <div className="relative w-56 h-80 z-10">
        <div className="absolute inset-0 border-2 border-red-900/40" />

        <motion.div
          className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-r from-[#1a1a1a] to-[#0d0d0d] border-r border-red-900/30 flex items-center justify-center overflow-hidden"
          animate={doorOpen ? { x: "-105%" } : { x: 0 }}
          transition={{ duration: 1.0, ease: [0.4, 0, 0.2, 1] }}
        >
          <span className="text-[8px] tracking-[0.3em] text-red-500/30 font-orbitron rotate-90 select-none">
            SECURITY
          </span>
        </motion.div>

        <motion.div
          className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-[#1a1a1a] to-[#0d0d0d] border-l border-red-900/30 flex items-center justify-center overflow-hidden"
          animate={doorOpen ? { x: "105%" } : { x: 0 }}
          transition={{ duration: 1.0, ease: [0.4, 0, 0.2, 1] }}
        >
          <span className="text-[8px] tracking-[0.3em] text-red-500/30 font-orbitron -rotate-90 select-none">
            DOOR
          </span>
        </motion.div>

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
      </div>

      {fadeOut && (
        <motion.div
          className="absolute inset-0 bg-black z-30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.0, ease: "easeInOut" }}
        />
      )}
    </motion.div>
  );
}

/* ── SCENE 4: Welcome Message ───────────────────────────────── */
function SceneWelcome({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(false);
  const [canExit, setCanExit] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setVisible(true), 200);
    const t2 = setTimeout(() => setCanExit(true), 2000);
    const t3 = setTimeout(onDone, 2500);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[200] bg-black flex items-center justify-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.5, ease: "easeInOut" }}
    >
      <motion.div
        className="text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
        transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <p className="text-[10px] tracking-[0.3em] text-red-500/60 font-orbitron mb-3">
          FACILITY ACCESS — GRANTED
        </p>
        <h1 className="text-4xl md:text-5xl font-orbitron font-bold tracking-[0.1em] text-[#eeeeee]">
          WELCOME, <span className="text-red-500/90">OPERATOR</span>
        </h1>
        <div className="mt-6 flex items-center justify-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
          <span className="text-[10px] tracking-[0.15em] text-green-400/60 font-mono">
            SYSTEM READY
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}

/* ── ENTRY SEQUENCE ──────────────────────────────────────────── */
const SCENES: Scene[] = [
  "authorization",
  "verification",
  "facility",
  "welcome",
  "done",
];

export default function EntrySequence({ onComplete }: EntrySequenceProps) {
  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const scene = SCENES[currentSceneIndex];

  const advanceScene = useCallback(() => {
    setCurrentSceneIndex((prev) => Math.min(prev + 1, SCENES.length - 1));
  }, []);

  useEffect(() => {
    if (scene === "done") {
      onComplete();
    }
  }, [scene, onComplete]);

  return (
    <AnimatePresence mode="wait">
      {scene === "authorization" && (
        <SceneAuthorization key="auth" onDone={advanceScene} />
      )}
      {scene === "verification" && (
        <SceneVerification key="verify" onDone={advanceScene} />
      )}
      {scene === "facility" && (
        <SceneFacility key="facility" onDone={advanceScene} />
      )}
      {scene === "welcome" && (
        <SceneWelcome key="welcome" onDone={advanceScene} />
      )}
    </AnimatePresence>
  );
}
