import { memo, useMemo } from "react";
import { motion } from "framer-motion";
import type { UserProfile } from "@/types";
import { XPBar } from "./XPBar";
import { useAnimatedNumber } from "@/hooks/useAnimatedNumber";

interface OperatorCardProps {
  user: UserProfile | null;
}

function getRank(xp: number): { title: string; level: number; xpMax: number } {
  if (xp < 100) return { title: "Recruit", level: 1, xpMax: 100 };
  if (xp < 300) return { title: "Agent", level: 2, xpMax: 300 };
  if (xp < 600) return { title: "Operative", level: 3, xpMax: 600 };
  if (xp < 1000) return { title: "Specialist", level: 4, xpMax: 1000 };
  if (xp < 2000) return { title: "Veteran", level: 5, xpMax: 2000 };
  if (xp < 3500) return { title: "Elite", level: 6, xpMax: 3500 };
  if (xp < 5000) return { title: "Commander", level: 7, xpMax: 5000 };
  return { title: "Director", level: 8, xpMax: 99999 };
}

function getXpInLevel(xp: number, xpMax: number): number {
  if (xpMax === 100) return xp;
  const thresholds = [0, 100, 300, 600, 1000, 2000, 3500, 5000];
  for (let i = thresholds.length - 1; i >= 0; i--) {
    if (xp >= thresholds[i]) {
      return xp - thresholds[i];
    }
  }
  return xp;
}

function OperatorCardComponent({ user }: OperatorCardProps) {
  const rank = useMemo(() => getRank(user?.xp ?? 0), [user?.xp]);
  const xpInLevel = useMemo(
    () => getXpInLevel(user?.xp ?? 0, rank.xpMax),
    [user?.xp, rank.xpMax],
  );
  const animatedCoins = useAnimatedNumber(user?.coins ?? 0, 1500, 400);

  return (
    <motion.div
      className="relative overflow-hidden rounded-xl border border-cyan-900/40 bg-gradient-to-b from-[#051515]/80 to-[#0a0a0a]/90 backdrop-blur-sm p-6 md:p-8"
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.2 }}
      style={{
        boxShadow:
          "0 0 40px rgba(0,255,255,0.05), inset 0 0 40px rgba(0,255,255,0.02)",
      }}
    >
      {/* Ambient glow */}
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-1/2 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse at center, rgba(0,255,255,0.06) 0%, transparent 70%)",
        }}
      />

      {/* Grid lines */}
      <div
        className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,255,0.1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Top holographic line */}
      <div className="absolute top-0 left-[10%] right-[10%] h-[1px] bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent" />

      {/* Content */}
      <div className="relative z-[1]">
        {/* Operator Name */}
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
        >
          <h2 className="font-orbitron text-xl md:text-2xl font-bold tracking-[0.1em] text-[#eeeeee]">
            {user?.username ?? "OPERATOR"}
          </h2>
          <p className="font-mono text-[10px] tracking-[0.2em] text-cyan-400/40 mt-1 uppercase">
            ARES Field Operative
          </p>
        </motion.div>

        {/* Rank & Level */}
        <motion.div
          className="text-center mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <div className="inline-block px-4 py-1.5 rounded border border-cyan-800/40 bg-cyan-950/20">
            <span className="font-orbitron text-xs tracking-[0.2em] text-cyan-400/70 uppercase">
              {rank.title}
            </span>
          </div>
          <p className="font-mono text-[9px] tracking-[0.15em] text-cyan-400/30 mt-2">
            LEVEL {rank.level}
          </p>
        </motion.div>

        {/* XP Bar */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
        >
          <XPBar
            current={xpInLevel}
            max={rank.xpMax}
            label="Experience Points"
          />
        </motion.div>

        {/* Coins */}
        <motion.div
          className="flex items-center justify-center gap-2 mb-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
        >
          <span className="text-yellow-500/60 text-sm">◆</span>
          <span className="font-orbitron text-lg tracking-[0.1em] text-yellow-400/80">
            {animatedCoins.toLocaleString()}
          </span>
          <span className="font-mono text-[9px] tracking-[0.15em] text-yellow-500/40 uppercase">
            Coins
          </span>
        </motion.div>

        {/* Status Grid */}
        <div className="grid grid-cols-2 gap-3">
          <motion.div
            className="px-3 py-2.5 rounded border border-green-900/30 bg-green-950/10"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.8, duration: 0.5 }}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="font-mono text-[8px] tracking-[0.15em] text-green-400/50 uppercase">
                Mission Status
              </span>
            </div>
            <span className="font-mono text-[11px] text-green-400/80 tracking-[0.05em]">
              Standby — No Active Mission
            </span>
          </motion.div>

          <motion.div
            className="px-3 py-2.5 rounded border border-cyan-900/30 bg-cyan-950/10"
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.85, duration: 0.5 }}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
              <span className="font-mono text-[8px] tracking-[0.15em] text-cyan-400/50 uppercase">
                Event Status
              </span>
            </div>
            <span className="font-mono text-[11px] text-cyan-400/80 tracking-[0.05em]">
              Awaiting Deployment
            </span>
          </motion.div>
        </div>
      </div>

      {/* Bottom holographic line */}
      <div className="absolute bottom-0 left-[10%] right-[10%] h-[1px] bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent" />
    </motion.div>
  );
}

export const OperatorCard = memo(OperatorCardComponent);
